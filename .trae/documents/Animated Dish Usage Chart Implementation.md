I have optimized the "Integral Chart" (Dish Usage Chart) by adding animations using `framer-motion`.

### Changes Implemented:
1.  **Animated Bars**: Used `motion.div` to animate the bars growing from 0 height to their actual value when the chart loads or data changes.
2.  **Staggered Entrance**: Added a delay based on the index (`index * 0.03s`) so the bars appear in a wave-like sequence from left to right.
3.  **Smooth Tooltips**: Improved the tooltip interaction with smoother transitions for opacity and position (`translate-y`).
4.  **Visual Polish**: Enhanced the bar styling and hover states for a more modern look.

The component `components/dish-usage-chart.tsx` has been updated and the project builds successfully.