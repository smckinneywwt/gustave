<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import AppBadge from '../components/ui/AppBadge.vue';
import AppCard from '../components/ui/AppCard.vue';
import TriforceRule from '../components/ui/TriforceRule.vue';
import type { Character, Item } from '../types';

type LineItem = {
  id: number;
  quantityOrdered: number;
  quantityReceived: number;
  warehouseLocationId: number | null;
  item: Item;
};

type PurchaseOrderDetail = {
  id: number;
  poNumber: string;
  status: 'pending' | 'partial' | 'received';
  notes: string | null;
  createdAt: string;
  character: Character;
  items: LineItem[];
};

const route = useRoute();
const po = ref<PurchaseOrderDetail | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const totalProgress = computed(() => {
  if (!po.value || po.value.items.length === 0) return 0;
  const ordered = po.value.items.reduce((sum, line) => sum + line.quantityOrdered, 0);
  const received = po.value.items.reduce((sum, line) => sum + line.quantityReceived, 0);
  if (ordered === 0) return 0;
  return Math.min((received / ordered) * 100, 100);
});

const progressCircumference = 2 * Math.PI * 24;

onMounted(async () => {
  const poNumber = route.params.poNumber as string;

  try {
    const res = await fetch(`/api/purchase-orders/${encodeURIComponent(poNumber)}`);

    if (res.status === 404) {
      error.value = `Purchase order "${poNumber}" not found`;
      return;
    }

    if (!res.ok) {
      error.value = 'Failed to load purchase order';
      return;
    }

    const json = await res.json() as { data: PurchaseOrderDetail };
    po.value = json.data;
  } catch {
    error.value = 'Failed to load purchase order';
  } finally {
    loading.value = false;
  }
});

function receivedColorClass(line: LineItem): string {
  if (line.quantityReceived >= line.quantityOrdered) return 'text-accent-green';
  if (line.quantityReceived > 0) return 'text-accent-gold';
  return 'text-text-primary';
}

function lineProgressPercent(line: LineItem): number {
  if (line.quantityOrdered === 0) return 0;
  return Math.min((line.quantityReceived / line.quantityOrdered) * 100, 100);
}

function lineProgressColor(line: LineItem): string {
  if (line.quantityReceived >= line.quantityOrdered) return 'bg-accent-green';
  if (line.quantityReceived > 0) return 'bg-accent-gold';
  return 'bg-text-primary/10';
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
</script>

<template>
  <div class="min-h-screen bg-bg-primary font-display text-text-primary">
    <!-- Atmospheric background layers -->
    <div class="fixed inset-0 pointer-events-none">
      <div
        class="absolute inset-0"
        style="background: radial-gradient(ellipse 60% 40% at 50% 0%, rgba(93, 187, 99, 0.04) 0%, transparent 70%), radial-gradient(ellipse 80% 50% at 50% 0%, rgba(15, 52, 96, 0.3) 0%, transparent 60%);"
      />
      <div
        class="absolute inset-0 opacity-[0.02]"
        style="background-image: repeating-conic-gradient(rgba(224, 217, 176, 1) 0% 25%, transparent 0% 50%); background-size: 40px 40px;"
      />
    </div>

    <div class="relative z-10">
      <div class="max-w-4xl mx-auto px-4 py-8">
        <!-- Back link -->
        <RouterLink
          to="/receiving"
          class="inline-flex items-center gap-2 text-sm text-text-primary/60 hover:text-accent-green transition-colors duration-200 mb-6
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary rounded"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to Receiving
        </RouterLink>

        <!-- Loading skeleton state -->
        <div
          v-if="loading"
          role="status"
        >
          <!-- Skeleton header card -->
          <div class="rounded-lg border border-border bg-bg-surface overflow-hidden animate-pulse">
            <div class="px-5 py-4 border-b border-border">
              <div class="flex items-center justify-between">
                <div class="h-7 w-32 rounded bg-bg-elevated/50" />
                <div class="h-6 w-20 rounded-full bg-bg-elevated/50" />
              </div>
            </div>
            <div class="px-5 py-5 space-y-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-bg-elevated/50 shrink-0" />
                <div class="h-4 w-48 rounded bg-bg-elevated/50" />
              </div>
              <div class="h-4 w-32 rounded bg-bg-elevated/50" />
            </div>
          </div>

          <!-- Skeleton table rows -->
          <div class="mt-6">
            <div class="h-4 w-24 rounded bg-bg-elevated/50 mb-4 animate-pulse" />
            <div class="rounded-lg border border-border overflow-hidden">
              <div
                v-for="i in 4"
                :key="i"
                class="flex items-center gap-4 px-5 py-3 border-b border-border last:border-b-0 animate-pulse"
              >
                <div class="h-4 w-32 rounded bg-bg-elevated/50" />
                <div class="h-4 w-20 rounded bg-bg-elevated/50" />
                <div class="ml-auto h-4 w-8 rounded bg-bg-elevated/50" />
                <div class="h-4 w-8 rounded bg-bg-elevated/50" />
              </div>
            </div>
          </div>
        </div>

        <!-- Error / 404 state -->
        <div
          v-else-if="error"
          class="flex flex-col items-center justify-center py-20"
        >
          <p class="text-accent-red font-display text-lg mb-4">
            {{ error }}
          </p>
          <RouterLink
            to="/receiving"
            class="text-accent-green hover:text-accent-green/80 transition-colors duration-200 font-display text-sm font-semibold
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary rounded px-2 py-1"
          >
            Return to Receiving
          </RouterLink>
        </div>

        <!-- PO Detail -->
        <template v-else-if="po">
          <!-- Header -->
          <AppCard class="detail-header">
            <template #header>
              <div class="flex items-center justify-between flex-wrap gap-3">
                <div class="flex items-center gap-4">
                  <h1 class="font-display text-2xl font-bold text-text-heading">
                    {{ po.poNumber }}
                  </h1>
                  <AppBadge :variant="po.status">
                    {{ po.status }}
                  </AppBadge>
                </div>

                <!-- Progress Ring -->
                <div class="flex items-center gap-2">
                  <svg
                    class="progress-ring"
                    width="64"
                    height="64"
                    viewBox="0 0 64 64"
                    aria-label="Receiving progress"
                    role="img"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="4"
                      class="text-border"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke-width="4"
                      stroke-linecap="round"
                      class="progress-ring-value"
                      :class="totalProgress >= 100 ? 'text-accent-green' : 'text-accent-gold'"
                      :stroke-dasharray="progressCircumference"
                      :stroke-dashoffset="progressCircumference - (progressCircumference * totalProgress / 100)"
                      transform="rotate(-90 32 32)"
                    />
                    <text
                      x="32"
                      y="32"
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-text-primary font-data text-xs font-semibold"
                      style="font-size: 11px;"
                    >
                      {{ Math.round(totalProgress) }}%
                    </text>
                  </svg>
                </div>
              </div>
            </template>

            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div>
                <dt class="font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50 mb-1">
                  Ordered By
                </dt>
                <dd class="flex items-center gap-3 font-data text-text-primary">
                  <img
                    :src="`/src/client/assets/characters/${po.character.name}.png`"
                    :alt="po.character.name"
                    class="portrait-glow w-10 h-10 rounded-full object-cover ring-2 ring-accent-green/30 shrink-0"
                  >
                  <span>
                    {{ po.character.name }}
                    <span class="text-text-primary/50">
                      — {{ po.character.title }}
                    </span>
                  </span>
                </dd>
              </div>

              <div>
                <dt class="font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50 mb-1">
                  Created
                </dt>
                <dd class="font-data text-text-primary">
                  {{ formatDate(po.createdAt) }}
                </dd>
              </div>

              <div
                v-if="po.notes"
                class="sm:col-span-2"
              >
                <dt class="font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50 mb-1">
                  Notes
                </dt>
                <dd class="font-data text-text-primary/80">
                  {{ po.notes }}
                </dd>
              </div>
            </dl>
          </AppCard>

          <TriforceRule />

          <!-- Line Items -->
          <section class="detail-items">
            <h2 class="font-display text-sm font-semibold uppercase tracking-[0.2em] text-text-primary/40 mb-4">
              Line Items
            </h2>

            <div class="rounded-lg border border-border bg-bg-surface overflow-hidden">
              <table class="w-full text-left">
                <thead>
                  <tr class="bg-bg-surface/50 border-b border-border">
                    <th
                      scope="col"
                      class="px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50"
                    >
                      Item
                    </th>
                    <th
                      scope="col"
                      class="px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50"
                    >
                      Category
                    </th>
                    <th
                      scope="col"
                      class="px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50 text-right"
                    >
                      Ordered
                    </th>
                    <th
                      scope="col"
                      class="px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50 text-right"
                    >
                      Received
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="line in po.items"
                    :key="line.id"
                    class="border-b border-border last:border-b-0 hover:bg-bg-surface/50 transition-colors duration-150"
                  >
                    <td class="px-5 py-3 font-data text-sm text-text-primary">
                      {{ line.item.name }}
                    </td>
                    <td class="px-5 py-3 font-data text-sm text-text-primary/70 capitalize">
                      {{ line.item.category }}
                    </td>
                    <td class="px-5 py-3 font-data text-sm text-text-primary text-right">
                      {{ line.quantityOrdered }}
                    </td>
                    <td class="px-5 py-3 pb-1 font-data text-sm text-right">
                      <span :class="receivedColorClass(line)">
                        {{ line.quantityReceived }}
                      </span>
                      <!-- Progress bar -->
                      <div class="mt-1.5 h-0.5 w-full rounded-full bg-border overflow-hidden">
                        <div
                          class="h-full rounded-full transition-all duration-500"
                          :class="lineProgressColor(line)"
                          :style="{ width: `${lineProgressPercent(line)}%` }"
                        />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Staggered entrance animations */
@media (prefers-reduced-motion: no-preference) {
  @keyframes fade-up {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .detail-header {
    animation: fade-up 0.5s ease-out both;
    animation-delay: 0.05s;
  }

  .detail-items {
    animation: fade-up 0.5s ease-out both;
    animation-delay: 0.2s;
  }
}

/* Character portrait glow pulse */
@media (prefers-reduced-motion: no-preference) {
  @keyframes glow-pulse {
    0%, 100% {
      box-shadow: 0 0 6px rgba(93, 187, 99, 0.2);
    }
    50% {
      box-shadow: 0 0 14px rgba(93, 187, 99, 0.4);
    }
  }

  .portrait-glow {
    animation: glow-pulse 3.5s ease-in-out infinite;
  }
}

/* Progress ring animated fill */
.progress-ring-value {
  transition: stroke-dashoffset 1s ease-out;
}
</style>
