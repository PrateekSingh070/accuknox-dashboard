import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import initialCategories from './dashboard.json';

export const useDashboardStore = create(
  persist(
    (set) => ({
      categories: initialCategories,
      addWidget: (categoryId, name, text) => set((state) => ({
        categories: state.categories.map((category) =>
          category.id === categoryId
            ? { ...category, widgets: [...category.widgets, {
                id: crypto.randomUUID(), name, text, type: 'text', visible: true
              }] }
            : category
        )
      })),
      setWidgetVisible: (categoryId, widgetId, visible) => set((state) => ({
        categories: state.categories.map((category) =>
          category.id === categoryId
            ? { ...category, widgets: category.widgets.map((widget) =>
                widget.id === widgetId ? { ...widget, visible } : widget
              ) }
            : category
        )
      })),
      applyVisibility: (categoryId, selectedIds) => set((state) => ({
        categories: state.categories.map((category) =>
          category.id === categoryId
            ? { ...category, widgets: category.widgets.map((widget) =>
                ({ ...widget, visible: selectedIds.includes(widget.id) })
              ) }
            : category
        )
      }))
    }),
    { name: 'security-dashboard-v1' }
  )
);
