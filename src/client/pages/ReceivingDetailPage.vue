<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import AppBadge from '../components/ui/AppBadge.vue';
import AppCard from '../components/ui/AppCard.vue';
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

      <!-- Loading state -->
      <div
        v-if="loading"
        class="flex items-center justify-center py-20"
      >
        <div class="text-text-primary/50 font-display text-lg">
          Loading purchase order...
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
        <AppCard>
          <template #header>
            <div class="flex items-center justify-between flex-wrap gap-3">
              <h1 class="font-display text-2xl font-bold text-text-heading">
                {{ po.poNumber }}
              </h1>
              <AppBadge :variant="po.status">
                {{ po.status }}
              </AppBadge>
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
                  class="w-10 h-10 rounded-full object-cover ring-2 ring-accent-green/30 shrink-0"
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

        <!-- Line Items -->
        <section class="mt-6">
          <h2 class="font-display text-sm font-semibold uppercase tracking-[0.2em] text-text-primary/40 mb-4">
            Line Items
          </h2>

          <div class="rounded-lg border border-border overflow-hidden">
            <table class="w-full text-left">
              <thead>
                <tr class="bg-bg-surface border-b border-border">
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
                  <td class="px-5 py-3 font-data text-sm text-right">
                    <span :class="receivedColorClass(line)">
                      {{ line.quantityReceived }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>
