// The "How to use" panel of each tool, by path. In `inputs`, each entry is [symbols, meaning, details]. The symbols
// are LaTeX, the same as in the equations, or { text } for an input that has none. `formula` is optional.
export const howTo = {
  '/solver/beam': {
    what: 'Deflection, bending stress, and safety factor for a single-span beam, by Euler–Bernoulli beam theory.',
    inputs: [
      [['L'], 'span', 'mm or in'],
      [['P', 'w'], 'point load, or load per unit length', 'the load case decides which'],
      [['b', 'h', 'd', 'd_o', 'd_i', 't'], 'section sizes', 'h is in the direction of the load'],
      [['E', 'S_y'], 'modulus and yield strength', 'filled in by the material, or type your own'],
      [['n_{target}'], 'target safety factor', 'on yield'],
      [['L/\\delta'], 'deflection limit', 'as a fraction of span, so 360 means L/360, or as a fixed value'],
    ],
    limits: [
      'Linear elastic material and small deflections. Self-weight is not included.',
      'Shear deflection is ignored, which is fine for L/h above about 10.',
      'Stress concentrations and lateral-torsional buckling are not checked.',
    ],
  },
  '/solver/bolts': {
    what: 'Preload and tightening torque for one bolt, and joint load factors if you add a tensile load. Proof strengths follow ISO 898-1 and SAE J429.',
    inputs: [
      [['d', 'p'], 'diameter and pitch', 'the pitch sets the stress area, Aₜ; unified threads use threads per inch, n'],
      [['S_p'], 'proof strength', 'from the property class or grade'],
      [['f'], 'preload fraction of proof load', '0.75 reusable, 0.9 permanent'],
      [['K'], 'nut factor', '0.133 to 0.28 in this page’s sources; published values vary widely by source and finish'],
      [['\\Delta K'], 'nut factor variation', 'sets the preload range'],
      [['P'], 'external tensile load', 'per bolt'],
      [['C'], 'joint constant', 'yours to supply, from bolt and joint stiffness:'],
    ],
    formula: { after: 'C', latex: 'C = \\tfrac{k_b}{k_b + k_m}' },
    limits: [
      'K is the main uncertainty, so design to the preload range, not only the target.',
      'Axial load only: no shear, bending, or prying.',
      'Embedment and relaxation are not included.',
    ],
  },
  '/solver/bearings': {
    what: 'Basic rating life per ISO 281. The life exponent is 3 for ball bearings and 10/3 for roller bearings.',
    inputs: [
      [['C'], 'dynamic load rating', 'bearing catalog'],
      [['P'], 'equivalent load', 'enter it, or have it worked out from the radial and axial loads'],
      [['F_r', 'F_a'], 'radial and axial loads', 'N or lbf'],
      [['X', 'Y'], 'radial and axial factors', 'bearing catalog, for your ratio of axial to radial load'],
      [['n'], 'speed', 'rpm'],
      [['L_{req}'], 'required life', 'hours'],
      [['a_1'], 'reliability factor', '1 at 90%, and lower above that; set by the reliability you pick'],
    ],
    limits: [
      'Load and speed are constant.',
      'The aISO life modification factor is not included, so lubrication and contamination are not accounted for.',
    ],
  },
  '/solver/fits': {
    what: 'Limits, clearance, and type of fit for hole-basis fits per ISO 286, up to 500 mm. Clearance is positive and interference negative. Deviations are in µm, or mil in Imperial.',
    inputs: [
      [['d'], 'nominal size', 'mm only'],
      [[{ text: 'Hole' }], 'tolerance class', 'H6 to H11'],
      [[{ text: 'Shaft' }], 'letter and grade', 'c to s (no e), grades 5 to 11 where ISO 286-2 lists them'],
      [['T'], 'operating temperature', 'only with “Fit at temperature” on'],
      [['\\alpha_{hole}', '\\alpha_{shaft}'], 'expansion coefficients', 'filled in by the material, or type your own'],
    ],
    limits: [
      'Sizes apply at 20 °C (ISO 1). The fit at temperature assumes both parts reach the same uniform temperature.',
      'Since 2010 the ISO 286 default is two-point size. If the fit depends on the envelope, add Ⓔ to the drawing callout.',
      'Press-fit stresses are not calculated.',
      'Values from ISO 286-2:1988 with its 2006 corrigendum; not yet checked against the 2010 edition.',
    ],
  },
  '/solver/springs': {
    what: 'Rate, shear stress, and solid and buckling checks for a round-wire helical compression spring in music wire (ASTM A228).',
    inputs: [
      [['d'], 'wire diameter', '0.10 to 6.5 mm; it also sets tensile strength, by A/dᵐ'],
      [['D'], 'mean diameter', 'OD − d, or enter OD'],
      [['N_a', 'N_t'], 'active and total coils', 'the end type sets the difference'],
      [['L_0'], 'free length', 'mm or in'],
      [['G'], 'shear modulus', 'from the wire size, or type your own'],
      [['f'], 'allowable stress, Ssy/Sut', '0.45 with the set not removed'],
      [['\\alpha'], 'end-condition constant for buckling', '0.5 to 2, from the end supports'],
      [['F', 'y'], 'load or deflection', 'enter either one'],
    ],
    limits: [
      'Static loading only. Fatigue and surge are not checked.',
      'Shear stress includes the Bergsträsser factor, KB, for wire curvature and direct shear.',
      'Aim for a spring index, C = D/d, of 4 to 12.',
    ],
  },
  '/solver/thermal': {
    what: 'Free growth of a part, stress in a fully constrained part, or the difference in growth between two materials:',
    formula: { after: 'what', latex: '\\Delta = (\\alpha_1 - \\alpha_2) L \\, \\Delta T' },
    inputs: [
      [['L'], 'length', 'shared by both parts for two materials; not needed when constrained'],
      [['\\Delta T'], 'temperature change', '°C or °F; negative for cooling'],
      [['\\alpha', '\\alpha_1', '\\alpha_2'], 'expansion coefficient', 'a mean over the temperature range shown with the material, where one is listed'],
      [['E'], 'modulus of elasticity', 'constrained only'],
      [['S_y'], 'yield strength', 'constrained only, and optional; the stress is checked against it'],
    ],
    limits: [
      'Temperature is uniform through each part.',
      'Constrained means fully restrained along one axis, with stress in the elastic range. Real supports give a little.',
      'Buckling is not checked.',
    ],
  },
  '/stack-up': {
    what: 'The gap at the end of a 1-D linear stack, by worst case, statistical (root sum square of σ), and Monte Carlo.',
    inputs: [
      [['x_i'], 'nominal', '0 for a geometric tolerance'],
      [['t_i^+', 't_i^-'], 'plus and minus', 'signed, such as −0.05; uneven ones are shifted to their mean'],
      [['d_i'], 'direction', '+ or − around the loop'],
      [[{ text: 'Distribution' }], 'normal or uniform', 'normal takes the tolerance as ±kσ'],
      [['k_i'], 'sigmas in the tolerance', '3 is usual'],
      [['LSL', 'USL'], 'limits', 'on the gap, optional'],
      [['N'], 'samples', 'the same seed repeats a run'],
    ],
    limits: [
      'Dimensions vary independently.',
      'Monte Carlo passes or fails on the middle 99.73% of samples.',
      'CSV columns: id, description, nominal, plus, minus, direction (1 or −1), distribution, k, and unit (mm or in, the same in every row). If unit is missing, you are asked.',
    ],
  },
}
