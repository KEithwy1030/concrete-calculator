# Concrete Calculator

> Free tool: how much concrete do I need for a slab, patio, driveway or footing?

## What it does

Enter length, width and thickness (feet/inches or meters/cm) and get:

- Cubic yards, cubic feet and cubic meters needed
- How many 40, 60 and 80 lb bags that is (rounded up)
- Estimated material cost at your price per cubic yard

Rectangular and round slabs supported. 10% waste allowance optional.

## The math

- Volume = length x width x thickness
- 1 cubic yard = 27 cubic feet
- Bag yields: 80 lb = 0.6 cu ft, 60 lb = 0.45 cu ft, 40 lb = 0.3 cu ft

## Example

10 ft x 10 ft slab, 4 in thick = 33.3 cu ft = 1.23 cu yd = 56 x 80 lb bags.

## Tech

Single static `index.html` (no build step, no dependencies, works offline).
Deployed on Vercel free tier. No database, no tracking, no sign-up.
