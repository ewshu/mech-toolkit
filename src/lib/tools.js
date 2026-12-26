// The Mechanical Solvers list on the home page, and the routes behind it.
// `reference` is the governing source shown in the right column.
export const calculators = [
  {
    path: '/solver/bolts',
    title: 'Bolt preload and torque',
    subtitle: 'Preload, tightening torque, and joint separation',
    reference: 'ISO 898-1, SAE J429',
  },
  {
    path: '/solver/beam',
    title: 'Beam deflection and stress',
    subtitle: 'Deflection, bending stress, and safety factor',
    reference: 'AWC Design Aid 6',
  },
  {
    path: '/solver/bearings',
    title: 'Rolling bearing life',
    subtitle: 'L10 life in revolutions and hours',
    reference: 'ISO 281',
  },
  {
    path: '/solver/fits',
    title: 'Limits and fits',
    subtitle: 'Hole and shaft limits, clearance, and fit at temperature',
    reference: 'ISO 286',
  },
  {
    path: '/solver/springs',
    title: 'Helical compression springs',
    subtitle: 'Rate, shear stress, solid height, and buckling',
    reference: 'Shigley, 11th ed.',
  },
  {
    path: '/solver/thermal',
    title: 'Thermal expansion',
    subtitle: 'Free growth, constrained stress, and mismatch',
    reference: 'OpenStax Physics 2',
  },
]

export const stackUp = {
  path: '/stack-up',
  title: 'Tolerance stack-up',
  subtitle: 'Worst case, RSS, and Monte Carlo for a 1-D stack',
}
