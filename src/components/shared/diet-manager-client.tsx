'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { History, Plus, Utensils } from 'lucide-react';
import { Badge, Button, Card, Input, Select, Textarea } from '@/components/ui/primitives';
import { formatDateIST, formatTime12h } from '@/lib/utils';
import type { DietPlanWithMeals, MealCategory, MemberWithDetails } from '@/types/database';

interface MealDraft {
  meal_category: MealCategory;
  meal_name: string;
  food_items_text: string;
  quantity: string;
  calories: string;
  recommended_time: string;
  instructions: string;
}

const DEFAULT_MEALS: MealDraft[] = [
  {
    meal_category: 'breakfast',
    meal_name: 'High-Protein Breakfast',
    food_items_text: '3 boiled eggs, Oats, 1 fruit',
    quantity: '1 bowl + 3 eggs',
    calories: '500',
    recommended_time: '08:30',
    instructions: 'Have within 1 hour of morning workout.',
  },
  {
    meal_category: 'lunch',
    meal_name: 'Clean Muscle Fuel Lunch',
    food_items_text: '200g chicken, Rice, Vegetables',
    quantity: '1 full plate',
    calories: '750',
    recommended_time: '13:30',
    instructions: 'Minimal oil.',
  },
  {
    meal_category: 'dinner',
    meal_name: 'Recovery Dinner',
    food_items_text: '2 chapatis, Paneer or chicken, Vegetables',
    quantity: '2 chapatis + 150g protein',
    calories: '600',
    recommended_time: '20:30',
    instructions: 'Finish 2 hours before sleep.',
  },
];

export function DietManagerClient({
  ptMembers,
  initialPlans,
}: {
  ptMembers: MemberWithDetails[];
  initialPlans: DietPlanWithMeals[];
}) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [selectedMemberId, setSelectedMemberId] = useState(ptMembers[0]?.id || '');
  const [showBuilder, setShowBuilder] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('Lean Muscle & Fat Loss Plan');
  const [goal, setGoal] = useState('Lean Muscle Gain');
  const [caloriesTarget, setCaloriesTarget] = useState('2200');
  const [planInstructions, setPlanInstructions] = useState(
    'Drink 4L water daily and upload all 3 meal photos on time.'
  );
  const [meals, setMeals] = useState<MealDraft[]>(DEFAULT_MEALS);

  const memberPlans = plans.filter((p) => !selectedMemberId || p.member_id === selectedMemberId);

  function updateMeal(idx: number, field: keyof MealDraft, val: string) {
    setMeals((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: val } : m)));
  }

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMemberId) {
      toast.error('Please select a Personal Training member');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        member_id: selectedMemberId,
        title,
        goal,
        daily_calories_target: caloriesTarget ? Number(caloriesTarget) : null,
        instructions: planInstructions,
        meals: meals.map((m) => ({
          meal_category: m.meal_category,
          meal_name: m.meal_name,
          food_items: m.food_items_text
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          quantity: m.quantity,
          calories: m.calories ? Number(m.calories) : null,
          recommended_time: m.recommended_time,
          instructions: m.instructions,
        })),
      };

      const res = await fetch('/api/diets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to save diet plan');
        setSaving(false);
        return;
      }

      toast.success('New diet plan assigned & previous plan archived in history!');
      setShowBuilder(false);
      router.refresh();
      const refreshRes = await fetch('/api/diets');
      if (refreshRes.ok) {
        const refData = await refreshRes.json();
        setPlans(refData.plans || []);
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Personal Training Diet Plans</h1>
          <p className="text-sm text-zinc-400">
            Manage Breakfast, Lunch, and Dinner plans with full diet history for PT members.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            className="w-60"
          >
            <option value="">All PT Members</option>
            {ptMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name} ({m.member_code})
              </option>
            ))}
          </Select>
          <Button onClick={() => setShowBuilder(!showBuilder)} disabled={ptMembers.length === 0}>
            <Plus className="h-4 w-4" />
            Create / Update Diet Plan
          </Button>
        </div>
      </div>

      {ptMembers.length === 0 && (
        <Card className="text-sm text-zinc-400">
          No Personal Training members found. Diet management is enabled for Personal Training
          members by default.
        </Card>
      )}

      {showBuilder && (
        <Card className="border-rose-500/30">
          <form onSubmit={handleSavePlan} className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Assign Diet Plan</h2>
              <Badge variant="lime">Archives previous active plan</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-zinc-400">PT Member *</label>
                <Select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="mt-1"
                >
                  {ptMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="text-xs text-zinc-400">Plan Title *</label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Daily Calories Target</label>
                <Input
                  type="number"
                  value={caloriesTarget}
                  onChange={(e) => setCaloriesTarget(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400">General Instructions</label>
              <Textarea
                rows={2}
                value={planInstructions}
                onChange={(e) => setPlanInstructions(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {meals.map((meal, idx) => (
                <div
                  key={meal.meal_category}
                  className="rounded-xl border border-white/10 bg-[#141820] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold uppercase text-rose-500">
                      {meal.meal_category}
                    </span>
                    <Input
                      type="time"
                      value={meal.recommended_time}
                      onChange={(e) => updateMeal(idx, 'recommended_time', e.target.value)}
                      className="w-32 h-8 text-xs"
                    />
                  </div>
                  <Input
                    placeholder="Meal Name"
                    value={meal.meal_name}
                    onChange={(e) => updateMeal(idx, 'meal_name', e.target.value)}
                  />
                  <Textarea
                    rows={2}
                    placeholder="Food items (comma separated)"
                    value={meal.food_items_text}
                    onChange={(e) => updateMeal(idx, 'food_items_text', e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Quantity"
                      value={meal.quantity}
                      onChange={(e) => updateMeal(idx, 'quantity', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Calories"
                      value={meal.calories}
                      onChange={(e) => updateMeal(idx, 'calories', e.target.value)}
                    />
                  </div>
                  <Input
                    placeholder="Meal instructions"
                    value={meal.instructions}
                    onChange={(e) => updateMeal(idx, 'instructions', e.target.value)}
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowBuilder(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving Diet Plan...' : 'Save & Assign Plan'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Diet Plan History & Active Plans */}
      <div className="space-y-4">
        {memberPlans.length === 0 ? (
          <Card className="text-sm text-zinc-500">No diet plans assigned yet for this selection.</Card>
        ) : (
          memberPlans.map((plan) => (
            <Card key={plan.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-rose-500" />
                    <h3 className="text-base font-semibold text-white">{plan.title}</h3>
                    <Badge variant={plan.is_active ? 'success' : 'default'}>
                      {plan.is_active ? 'Active Plan' : 'Previous History'}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Member: <strong className="text-zinc-200">{plan.member?.full_name}</strong> •
                    Effective {formatDateIST(plan.effective_from)} •{' '}
                    {plan.daily_calories_target ? `${plan.daily_calories_target} kcal/day` : ''}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                  <History className="h-3.5 w-3.5" />
                  {plan.meals.length} meals
                </span>
              </div>

              {plan.instructions && (
                <p className="rounded-xl bg-[#141820] px-3.5 py-2.5 text-xs text-zinc-300 border border-white/[0.06]">
                  {plan.instructions}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['breakfast', 'lunch', 'dinner'] as MealCategory[]).map((cat) => {
                  const meal = plan.meals.find((m) => m.meal_category === cat);
                  if (!meal) return null;
                  return (
                    <div
                      key={meal.id}
                      className="rounded-xl border border-white/[0.07] bg-[#141820] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                          {cat}
                        </span>
                        <span className="text-xs text-zinc-400">
                          {formatTime12h(meal.recommended_time)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white">{meal.meal_name}</p>
                      <ul className="space-y-1 text-xs text-zinc-300">
                        {meal.food_items.map((item, i) => (
                          <li key={i}>• {item}</li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
                        <span>{meal.quantity || 'Standard'}</span>
                        <span>{meal.calories ? `${meal.calories} kcal` : ''}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
