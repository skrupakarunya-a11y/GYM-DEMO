import { Utensils } from 'lucide-react';
import { requirePageAuth } from '@/lib/auth';
import { getDietPlansWithMeals } from '@/lib/data-service';
import { Badge, Card } from '@/components/ui/primitives';
import { formatDateIST, formatTime12h } from '@/lib/utils';
import type { MealCategory } from '@/types/database';

export default async function MemberDietPage() {
  const user = await requirePageAuth(['member']);
  const plans = user.memberId ? await getDietPlansWithMeals({ memberId: user.memberId }) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Assigned Diet Plan</h1>
        <p className="text-sm text-zinc-400">
          Breakfast, Lunch, and Dinner prescribed by your trainer.
        </p>
      </div>

      {plans.length === 0 ? (
        <Card className="text-sm text-zinc-400">
          No diet plan assigned yet. Diet plans are enabled for Personal Training members.
        </Card>
      ) : (
        plans.map((plan) => (
          <Card key={plan.id} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-rose-500" />
                <h2 className="text-base font-semibold text-white">{plan.title}</h2>
              </div>
              <Badge variant={plan.is_active ? 'success' : 'default'}>
                {plan.is_active ? 'Active' : 'Previous'}
              </Badge>
            </div>
            <p className="text-xs text-zinc-400">
              Effective {formatDateIST(plan.effective_from)}
              {plan.daily_calories_target ? ` • Target: ${plan.daily_calories_target} kcal/day` : ''}
            </p>
            {plan.instructions && (
              <p className="rounded-xl bg-[#141820] p-3 text-xs text-zinc-300 border border-white/[0.06]">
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
                      <span className="text-xs font-bold uppercase text-rose-500">{cat}</span>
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
                    {meal.instructions && (
                      <p className="text-[11px] text-zinc-400 pt-2 border-t border-white/[0.06]">
                        {meal.instructions}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
