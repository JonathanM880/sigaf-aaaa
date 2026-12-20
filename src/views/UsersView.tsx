import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../data/catalogs';
import { DedicationType, Role } from '../types';

export const UsersView: React.FC = () => {
  const { state, addUser, notify } = useApp();
  const [showModal, setShowModal] = useState(false);

  const [cedula, setCedula] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [roles, setRoles] = useState<Role[]>(['docente']);
  const [dedication, setDedication] = useState<DedicationType>('TC');
  const [category, setCategory] = useState('Titular Auxiliar 1');
  const [regime, setRegime] = useState('LOES — Carrera y Escalafón');

  const toggleRole = (r: Role) => {
    setRoles((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCedula = cedula.replace(/\D/g, '');
    if (cleanCedula.length !== 10) {
      notify('La cédula debe tener exactamente 10 dígitos.', 'warning');
      return;
    }
    if (state.users.some((u) => u.cedula === cleanCedula)) {
      notify('Ya existe un usuario con esa cédula.', 'warning');
      return;
    }
    if (!fullName.trim() || !email.trim().endsWith('@uce.edu.ec')) {
      notify('Ingresa nombre completo y un correo institucional @uce.edu.ec.', 'warning');
      return;
    }
    if (roles.length === 0) {
      notify('Selecciona al menos un rol.', 'warning');
      return;
    }

    const isDoc = roles.includes('docente');
    addUser({
      cedula: cleanCedula,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      roles,
      ...(isDoc
        ? {
            dedication,
            contractModality: dedication === 'TP' ? 'Contrato Ocasional' : 'Nombramiento',
            category: category.trim(),
            regime: regime.trim(),
          }
        : {}),
    });

    setShowModal(false);
    setCedula('');
    setFullName('');
    setEmail('');
    setRoles(['docente']);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Usuarios</h1>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Administración de cuentas institucionales y asignación de roles en la FCA.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="h-9 px-3.5 rounded-md bg-[#1E3A5F] text-white text-xs font-medium hover:bg-[#162C49] inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Crear usuario
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-xs font-medium text-[#4B5563] text-left">
              <tr>
                <th className="px-4 py-2.5 whitespace-nowrap">Cédula</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Apellidos y nombres</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Correo institucional</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Roles</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Dedicación / Categoría</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-xs">
              {state.users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-3 font-mono text-[#374151] whitespace-nowrap">
                    {u.cedula}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#111827] whitespace-nowrap">
                    {u.fullName}
                  </td>
                  <td className="px-4 py-3 text-[#4B5563] whitespace-nowrap">{u.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded bg-[#EEF3F8] text-[#1E3A5F] text-[11px] font-medium whitespace-nowrap"
                        >
                          {ROLE_LABELS[r]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#4B5563] whitespace-nowrap">
                    {u.dedication ? `${u.dedication} (${u.weeklyHours} h) · ${u.category}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg bg-white rounded-lg border border-[#E5E7EB] shadow-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#111827]">Crear usuario</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#6B7280] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#374151] mb-1">Cédula (10 dígitos)</label>
                  <input
                    required
                    type="text"
                    maxLength={10}
                    value={cedula}
                    onChange={(e) => setCedula(e.target.value.replace(/\D/g, ''))}
                    placeholder="1712345678"
                    className="w-full px-3 py-2 font-mono border border-[#D1D5DB] rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#374151] mb-1">Correo @uce.edu.ec</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@uce.edu.ec"
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#374151] mb-1">
                  Apellidos y nombres completos
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. Salazar Mena Paola Andrea"
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-[#374151] mb-1.5">Roles</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-2 px-2.5 py-1.5 border border-[#E5E7EB] rounded cursor-pointer hover:bg-[#F9FAFB]"
                    >
                      <input
                        type="checkbox"
                        checked={roles.includes(r)}
                        onChange={() => toggleRole(r)}
                        className="accent-[#1E3A5F]"
                      />
                      <span className="text-[#374151]">{ROLE_LABELS[r]}</span>
                    </label>
                  ))}
                </div>
              </div>

              {roles.includes('docente') && (
                <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-[#374151] mb-1">Dedicación</label>
                    <select
                      value={dedication}
                      onChange={(e) => setDedication(e.target.value as DedicationType)}
                      className="w-full px-2 py-1.5 border border-[#D1D5DB] rounded bg-white"
                    >
                      <option value="TC">TC (40 h)</option>
                      <option value="MT">MT (20 h)</option>
                      <option value="TP">TP (12 h)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-[#374151] mb-1">Categoría</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-2 py-1.5 border border-[#D1D5DB] rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#374151] mb-1">Régimen</label>
                    <input
                      type="text"
                      value={regime}
                      onChange={(e) => setRegime(e.target.value)}
                      className="w-full px-2 py-1.5 border border-[#D1D5DB] rounded"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 text-xs font-medium text-[#374151] border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162C49]"
              >
                Crear usuario
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

