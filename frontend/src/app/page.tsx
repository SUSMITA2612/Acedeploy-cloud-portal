'use client';

import React, { useEffect, useState } from 'react';
import { Server, Plus, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CloudInstance {
  id: string;
  name: string;
  region: string;
  instanceType: string;
  status: 'PROVISIONING' | 'RUNNING' | 'STOPPED' | 'TERMINATED';
  privateIp: string;
  hourlyCostUsd: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function DashboardPage() {
  const [token, setToken] = useState<string>('');
  const [instances, setInstances] = useState<CloudInstance[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [name, setName] = useState('');
  const [region, setRegion] = useState('ap-south-1');
  const [instanceType, setInstanceType] = useState('c6i.large');

  useEffect(() => {
    async function authenticateAndFetch() {
      try {
        setLoading(true);
        setError(null);
        const authRes = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'engineer@rtds.in', password: 'Cloud@2026' }),
        });
        if (!authRes.ok) throw new Error('Authentication failed with backend service');
        const { accessToken } = await authRes.json();
        setToken(accessToken);

        const listRes = await fetch(`${API_BASE}/instances`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!listRes.ok) throw new Error('Failed to load cloud instances');
        setInstances(await listRes.json());
      } catch (err: any) {
        setError(err.message || 'Unable to reach Cloud Control Plane');
      } finally {
        setLoading(false);
      }
    }
    authenticateAndFetch();
  }, []);

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/instances`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), region, instanceType }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(Array.isArray(data.error?.message) ? data.error.message.join(', ') : 'Provisioning failed');
      }
      setInstances((prev) => [data, ...prev]);
      setName('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-8">
      <header className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <Server className="w-8 h-8 text-sky-400" />
          <div>
            <h1 className="text-2xl font-bold">AceDeploy Cloud Portal</h1>
            <p className="text-sm text-slate-400">Multi-Region Compute, Kubernetes & GPU Provisioning</p>
          </div>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-center gap-2 bg-red-950/60 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Provisioning Form */}
      <section aria-labelledby="provision-heading" className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 id="provision-heading" className="text-lg font-semibold mb-4">Launch New Cloud Node</h2>
        <form onSubmit={handleProvision} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="node-name" className="block text-xs text-slate-400 mb-1">Instance Hostname</label>
            <input
              id="node-name"
              type="text"
              required
              placeholder="e.g. prod-k8s-node-01"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="region-select" className="block text-xs text-slate-400 mb-1">Availability Region</label>
            <select
              id="region-select"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="ap-south-1">ap-south-1 (Mumbai, IN)</option>
              <option value="us-east-1">us-east-1 (N. Virginia, US)</option>
              <option value="eu-west-2">eu-west-2 (London, UK)</option>
            </select>
          </div>
          <div>
            <label htmlFor="type-select" className="block text-xs text-slate-400 mb-1">Compute Flavor</label>
            <select
              id="type-select"
              value={instanceType}
              onChange={(e) => setInstanceType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="c6i.large">c6i.large (2 vCPU, 4GB) - $0.085/hr</option>
              <option value="r6i.xlarge">r6i.xlarge (4 vCPU, 32GB) - $0.252/hr</option>
              <option value="g5.xlarge">g5.xlarge (NVIDIA A10G GPU) - $1.006/hr</option>
              <option value="k8s.medium">k8s.medium (Managed K8s Node) - $0.064/hr</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold py-2 px-4 rounded-lg text-sm transition"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Provisioning...' : 'Deploy Instance'}
            </button>
          </div>
        </form>
      </section>

      {/* Instance Inventory Table with Loading & Empty States */}
      <section aria-labelledby="inventory-heading" className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <h2 id="inventory-heading" className="font-semibold">Active Cloud Fleet ({instances.length})</h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400 flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-sky-400" />
            <p>Synchronizing cluster state...</p>
          </div>
        ) : instances.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <p className="font-medium text-slate-300">No cloud instances deployed yet</p>
            <p className="text-sm mt-1">Use the provisioning form above to launch your first compute or GPU node.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3">Hostname</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Flavor</th>
                  <th className="px-4 py-3">Private IP</th>
                  <th className="px-4 py-3">Cost/Hr</th>
                  <th className="px-4 py-3">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {instances.map((inst) => (
                  <tr key={inst.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-slate-100">{inst.name}</td>
                    <td className="px-4 py-3 text-slate-300">{inst.region}</td>
                    <td className="px-4 py-3 font-mono text-xs text-sky-300">{inst.instanceType}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{inst.privateIp}</td>
                    <td className="px-4 py-3 text-slate-300">${Number(inst.hourlyCostUsd).toFixed(3)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {inst.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
