import React, { useState } from 'react';
import { GlassCard, NeonButton } from '../components/UI';
import { Pill, Plus, Trash2 } from 'lucide-react';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';

export const Medications: React.FC = () => {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  
  const medications = useLiveQuery(() => db.medications.toArray());

  const addMedication = async () => {
    if (!name || !dosage) return;
    await db.medications.add({
      name,
      dosage,
      frequency,
      times: [],
      mealRelation: 'any',
      startDate: new Date().toISOString(),
      endDate: '',
      active: true
    });
    setName('');
    setDosage('');
    setFrequency('');
  };

  const deleteMedication = async (id: number) => {
    await db.medications.delete(id);
  };

  return (
    <div className="pb-32 pt-8 px-6 md:px-12 max-w-7xl mx-auto space-y-8">
      <div className="space-y-1">
        <p className="text-white/40 text-sm font-medium uppercase tracking-wider">Your Health</p>
        <h1 className="text-4xl md:text-6xl font-bold italic">Medications</h1>
      </div>
      
      <GlassCard className="p-6 space-y-4">
        <h2 className="text-xl font-bold">Add New Medication</h2>
        <input 
          className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-accent"
          placeholder="Medication Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input 
          className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-accent"
          placeholder="Dosage (e.g., 500mg)"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
        />
        <input 
          className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-accent"
          placeholder="Frequency (e.g., Daily)"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
        />
        <NeonButton onClick={addMedication} className="w-full">
          <Plus size={20} /> Add Medication
        </NeonButton>
      </GlassCard>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Scheduled Medications</h2>
        {medications?.length === 0 ? (
          <GlassCard className="p-8 text-center space-y-4">
            <Pill size={48} className="text-accent mx-auto" />
            <p className="text-white/60">No medications scheduled.</p>
          </GlassCard>
        ) : (
          medications?.map(med => (
            <GlassCard key={med.id} className="p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg">{med.name}</h3>
                <p className="text-sm text-white/60">{med.dosage} - {med.frequency}</p>
              </div>
              <NeonButton variant="outline" onClick={() => deleteMedication(med.id!)} className="px-3 py-3">
                <Trash2 size={18} />
              </NeonButton>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};
