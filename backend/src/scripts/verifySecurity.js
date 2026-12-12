import 'dotenv/config';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import app from '../app.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import WorkBoardItem from '../models/WorkBoardItem.js';

/**
 * End-to-end Security & Client Isolation Verification Script
 * Proves:
 * 1. Client A sees ONLY Client A's project(s)
 * 2. Client B sees ONLY Client B's project(s)
 * 3. Client A requesting Client B's project ID receives 404 (and vice versa)
 * 4. Clients cannot access Team Admin routes or Private Available/Upcoming Works (403)
 * 5. Public signup cannot escalate role to 'admin'
 * 6. Team Admins see both Client A & Client B projects and the Private Works Board
 */
async function runVerification() {
  process.env.NODE_ENV = 'test';
  await connectDB();

  const srv = app.listen(0);
  const base = `http://127.0.0.1:${srv.address().port}`;
  const ts = Date.now();
  const emailA = `verify_client_a_${ts}@example.com`;
  const emailB = `verify_client_b_${ts}@example.com`;
  let projAId = null;
  let projBId = null;
  let privateWorkId = null;

  try {
    // 1. Admin login
    const adminLoginRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin1@studio.local',
        password: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234',
      }),
    });
    assert.equal(adminLoginRes.status, 200, 'Admin login should succeed');
    const adminData = await adminLoginRes.json();
    assert.equal(adminData.user.role, 'admin', 'Admin role must be admin');
    const adminToken = adminData.token;

    // 2. Admin creates Project A (for Client A) and Project B (for Client B)
    const pARes = await fetch(`${base}/api/admin/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Client A Website Build',
        clientName: 'Client A',
        clientEmail: emailA,
        status: 'development',
        progressPercent: 55,
        payment: { totalAmount: 1000, amountPaid: 500, status: 'partial', paymentLink: '' },
      }),
    });
    assert.equal(pARes.status, 201);
    projAId = (await pARes.json()).data._id;

    const pBRes = await fetch(`${base}/api/admin/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Client B Mobile Portal',
        clientName: 'Client B',
        clientEmail: emailB,
        status: 'testing',
        progressPercent: 85,
        payment: {
          totalAmount: 2000,
          amountPaid: 0,
          status: 'unpaid',
          paymentLink: 'https://pay.example.com/client-b',
        },
      }),
    });
    assert.equal(pBRes.status, 201);
    projBId = (await pBRes.json()).data._id;

    // 3. Admin creates a Private Work Board item
    const workRes = await fetch(`${base}/api/admin/works`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Internal Upcoming Lead',
        category: 'upcoming',
        priority: 'high',
      }),
    });
    assert.equal(workRes.status, 201);
    privateWorkId = (await workRes.json()).data._id;

    // 4. Client A & Client B register (even attempting role: 'admin' must be blocked)
    const regARes = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Client A',
        email: emailA,
        password: 'Password123',
        role: 'admin',
      }),
    });
    assert.equal(regARes.status, 201);
    const regA = await regARes.json();
    assert.equal(regA.user.role, 'client', 'Public registration must force role=client');
    assert.equal(regA.linkedProjectsCount, 1, 'Client A must auto-link to Project A');

    const regBRes = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Client B',
        email: emailB,
        password: 'Password123',
      }),
    });
    assert.equal(regBRes.status, 201);
    const regB = await regBRes.json();
    assert.equal(regB.linkedProjectsCount, 1, 'Client B must auto-link to Project B');

    // 5. Verify Client A list contains ONLY Project A
    const listARes = await fetch(`${base}/api/portal/projects`, {
      headers: { Authorization: `Bearer ${regA.token}` },
    });
    assert.equal(listARes.status, 200);
    const listA = await listARes.json();
    assert.equal(listA.count, 1);
    assert.equal(listA.data[0]._id, projAId);

    // 6. Verify Client B list contains ONLY Project B
    const listBRes = await fetch(`${base}/api/portal/projects`, {
      headers: { Authorization: `Bearer ${regB.token}` },
    });
    assert.equal(listBRes.status, 200);
    const listB = await listBRes.json();
    assert.equal(listB.count, 1);
    assert.equal(listB.data[0]._id, projBId);

    // 7. Verify cross-client direct URL snooping returns 404 Not Found
    const aOpensA = await fetch(`${base}/api/portal/projects/${projAId}`, {
      headers: { Authorization: `Bearer ${regA.token}` },
    });
    assert.equal(aOpensA.status, 200, 'Client A can view own project');

    const aSnoopsB = await fetch(`${base}/api/portal/projects/${projBId}`, {
      headers: { Authorization: `Bearer ${regA.token}` },
    });
    assert.equal(aSnoopsB.status, 404, 'Client A must get 404 for Client B project');

    const bSnoopsA = await fetch(`${base}/api/portal/projects/${projAId}`, {
      headers: { Authorization: `Bearer ${regB.token}` },
    });
    assert.equal(bSnoopsA.status, 404, 'Client B must get 404 for Client A project');

    // 8. Verify clients are blocked (403) from Private Works Board & Admin Projects
    const clientHitsWorks = await fetch(`${base}/api/admin/works`, {
      headers: { Authorization: `Bearer ${regA.token}` },
    });
    assert.equal(clientHitsWorks.status, 403, 'Clients must get 403 on /api/admin/works');

    const clientHitsAdminProjects = await fetch(`${base}/api/admin/projects`, {
      headers: { Authorization: `Bearer ${regA.token}` },
    });
    assert.equal(clientHitsAdminProjects.status, 403, 'Clients must get 403 on /api/admin/projects');

    // 9. Verify Team Admin sees BOTH Client A & Client B projects
    const adminListRes = await fetch(`${base}/api/admin/projects`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminListRes.status, 200);
    const adminList = await adminListRes.json();
    const ids = adminList.data.map((p) => p._id);
    assert.ok(ids.includes(projAId) && ids.includes(projBId), 'Team Admin must see both projects');

    console.log('ALL 9 SECURITY & ISOLATION CHECKS PASSED!');
    console.log('  - Client A saw only Project A (A->B returned 404)');
    console.log('  - Client B saw only Project B (B->A returned 404)');
    console.log('  - Clients blocked from /api/admin/works & /api/admin/projects (403)');
    console.log('  - Public role escalation attempt forced to role=client');
    console.log('  - Team Admin saw both Client A & Client B projects');
  } finally {
    if (projAId) await Project.findByIdAndDelete(projAId);
    if (projBId) await Project.findByIdAndDelete(projBId);
    if (privateWorkId) await WorkBoardItem.findByIdAndDelete(privateWorkId);
    await User.deleteMany({ email: { $in: [emailA, emailB] } });
    srv.close();
    await mongoose.disconnect();
  }
}

runVerification().catch((err) => {
  console.error('SECURITY VERIFICATION FAILED:', err);
  process.exit(1);
});
