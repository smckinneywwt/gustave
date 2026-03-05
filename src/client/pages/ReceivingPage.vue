<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import AppBadge from '../components/ui/AppBadge.vue';
import type { PurchaseOrderSummary } from '../types/index.js';

type StatusFilter = 'all' | 'pending' | 'partial' | 'received';

const purchaseOrders = ref<PurchaseOrderSummary[]>([]);
const isLoading = ref(true);
const error = ref<string | null>(null);
const searchQuery = ref('');
const activeFilter = ref<StatusFilter>('all');

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Partial', value: 'partial' },
  { label: 'Received', value: 'received' },
];

const filteredOrders = computed(() => {
  let result = purchaseOrders.value;

  if (activeFilter.value !== 'all') {
    result = result.filter((po) => po.status === activeFilter.value);
  }

  const query = searchQuery.value.trim()
    .toLowerCase();
  if (query) {
    result = result.filter(
      (po) =>
        po.poNumber.toLowerCase()
          .includes(query)
          || po.characterName.toLowerCase()
            .includes(query),
    );
  }

  return result;
});

async function fetchPurchaseOrders() {
  isLoading.value = true;
  error.value = null;

  try {
    const response = await fetch('/api/purchase-orders');
    if (!response.ok) {
      throw new Error(`Failed to load purchase orders (${response.status})`);
    }
    const json = await response.json() as { data: PurchaseOrderSummary[] };
    purchaseOrders.value = json.data;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'An unexpected error occurred';
  } finally {
    isLoading.value = false;
  }
}

onMounted(fetchPurchaseOrders);
</script>

<template>
  <!-- AppShell -->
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
      <!-- AppNav -->
      <nav
        role="navigation"
        aria-label="Main navigation"
        class="flex items-center justify-between px-6 py-4 border-b border-border bg-bg-surface/80 backdrop-blur-sm"
      >
        <RouterLink
          to="/"
          class="font-display text-xl font-bold tracking-wide text-text-heading
                 hover:text-accent-green transition-colors duration-200
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary rounded"
        >
          Gustave's Warehouse
        </RouterLink>

        <div class="flex items-center gap-6">
          <RouterLink
            to="/"
            class="font-display text-sm font-semibold uppercase tracking-widest text-text-primary/60
                   hover:text-accent-green transition-colors duration-200
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary rounded px-2 py-1"
          >
            Home
          </RouterLink>
          <RouterLink
            to="/receiving"
            class="font-display text-sm font-semibold uppercase tracking-widest text-text-primary
                   hover:text-accent-green transition-colors duration-200
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary rounded px-2 py-1"
            aria-current="page"
          >
            Receiving
          </RouterLink>
        </div>
      </nav>

      <main class="max-w-5xl mx-auto px-4 py-10">
        <!-- Page Header -->
        <section class="mb-8">
          <h1 class="font-display text-3xl font-extrabold text-text-heading tracking-tight mb-2">
            Purchase Orders
          </h1>
          <p class="font-display text-sm text-text-primary/60">
            Browse and search all purchase orders at the dock.
          </p>
        </section>

        <!-- Search & Filters -->
        <section
          class="mb-6 space-y-4"
          aria-label="Search and filter controls"
        >
          <!-- Search Input -->
          <div>
            <label
              for="po-search"
              class="block font-display text-xs font-semibold uppercase tracking-wider text-text-primary/60 mb-2"
            >
              Search
            </label>
            <div class="relative max-w-md">
              <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-primary/40">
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
                  <circle
                    cx="11"
                    cy="11"
                    r="8"
                  />
                  <line
                    x1="21"
                    y1="21"
                    x2="16.65"
                    y2="16.65"
                  />
                </svg>
              </div>
              <input
                id="po-search"
                v-model="searchQuery"
                type="text"
                placeholder="Filter by PO number or character..."
                class="w-full h-10 pl-10 pr-4 rounded-lg border border-white/15
                       bg-bg-elevated text-text-primary font-data text-sm tracking-wide
                       placeholder:text-text-primary/30
                       focus:outline-none focus:border-accent-green focus:ring-1 focus:ring-accent-green
                       transition-colors duration-200"
              >
            </div>
          </div>

          <!-- Status Filter Tabs -->
          <div
            role="group"
            aria-label="Filter by status"
            class="flex gap-2"
          >
            <button
              v-for="filter in statusFilters"
              :key="filter.value"
              type="button"
              :class="[
                'px-4 py-1.5 rounded-full font-display text-xs font-semibold uppercase tracking-wider',
                'border transition-colors duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
                activeFilter === filter.value
                  ? 'bg-accent-green/15 text-accent-green border-accent-green/40'
                  : 'bg-transparent text-text-primary/50 border-white/10 hover:text-text-primary hover:border-white/20',
              ]"
              :aria-pressed="activeFilter === filter.value"
              @click="activeFilter = filter.value"
            >
              {{ filter.label }}
            </button>
          </div>
        </section>

        <!-- Loading State -->
        <div
          v-if="isLoading"
          class="flex items-center justify-center py-20"
          role="status"
        >
          <div class="flex items-center gap-3 text-text-primary/50">
            <svg
              class="w-5 h-5 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span class="font-display text-sm">Loading purchase orders...</span>
          </div>
        </div>

        <!-- Error State -->
        <div
          v-else-if="error"
          class="rounded-lg border border-accent-red/30 bg-accent-red/10 px-5 py-4"
          role="alert"
        >
          <p class="font-display text-sm text-accent-red">
            {{ error }}
          </p>
          <button
            type="button"
            class="mt-2 font-display text-xs font-semibold uppercase tracking-wider text-accent-red/80 hover:text-accent-red
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary rounded"
            @click="fetchPurchaseOrders"
          >
            Retry
          </button>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="filteredOrders.length === 0 && !isLoading"
          class="flex flex-col items-center py-16 text-text-primary/40"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-10 h-10 mb-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line
              x1="12"
              y1="22.08"
              x2="12"
              y2="12"
            />
          </svg>
          <p class="font-display text-sm">
            {{ searchQuery || activeFilter !== 'all' ? 'No purchase orders match your filters.' : 'No purchase orders found.' }}
          </p>
        </div>

        <!-- PO Table -->
        <div
          v-else
          class="rounded-lg border border-border bg-bg-surface overflow-hidden"
        >
          <table class="w-full">
            <thead>
              <tr class="border-b border-border bg-bg-surface/50">
                <th class="px-5 py-3 text-left font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50">
                  PO Number
                </th>
                <th class="px-5 py-3 text-left font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50">
                  Character
                </th>
                <th class="px-5 py-3 text-left font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50">
                  Status
                </th>
                <th class="px-5 py-3 text-right font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50">
                  Items
                </th>
                <th class="px-5 py-3 text-right font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50">
                  Ordered
                </th>
                <th class="px-5 py-3 text-right font-display text-xs font-semibold uppercase tracking-wider text-text-primary/50">
                  Received
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="po in filteredOrders"
                :key="po.id"
                class="border-b border-border/50 last:border-b-0 hover:bg-bg-elevated/30 transition-colors duration-150"
              >
                <td class="px-5 py-3">
                  <RouterLink
                    :to="`/receiving/${po.poNumber}`"
                    class="font-data text-sm font-semibold text-accent-green hover:text-accent-green/80
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface rounded"
                  >
                    {{ po.poNumber }}
                  </RouterLink>
                </td>
                <td class="px-5 py-3 font-display text-sm text-text-primary">
                  {{ po.characterName }}
                </td>
                <td class="px-5 py-3">
                  <AppBadge :variant="po.status">
                    {{ po.status }}
                  </AppBadge>
                </td>
                <td class="px-5 py-3 text-right font-data text-sm text-text-primary/70">
                  {{ po.totalItems }}
                </td>
                <td class="px-5 py-3 text-right font-data text-sm text-text-primary/70">
                  {{ po.totalOrdered }}
                </td>
                <td class="px-5 py-3 text-right font-data text-sm text-text-primary/70">
                  {{ po.totalReceived }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  </div>
</template>
