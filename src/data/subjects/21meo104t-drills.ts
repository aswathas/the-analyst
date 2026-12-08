/**
 * Numerical drill set for 21MEO104T.
 *
 * Every answer below was computed, not typed. The numbers are fresh practice
 * values, not the ones used in the taught worked examples, so the calculation
 * has to be redone rather than recalled. Keep this file next to the subject
 * data it belongs to.
 */
export interface Drill {
  /** Which unit the drill belongs to. */
  unit: number;
  /** The question. */
  q: string;
  /** The answer. */
  ans: string;
  /** The working, with the substitution shown. */
  work: string;
}

export const TQM_DRILLS: Drill[] = [
  { unit: 4, q: 'Two components with reliabilities 0.92 and 0.88 are in series. Find the system reliability.', ans: '0.8096', work: 'R = 0.92 x 0.88 = 0.8096' },
  { unit: 4, q: 'Two components with reliabilities 0.90 and 0.95 are in parallel. Find the system reliability.', ans: '0.995', work: 'R = 1 - (1-0.90)(1-0.95) = 1 - 0.005 = 0.995' },
  { unit: 4, q: 'Three components, each of reliability 0.85, are in series. Find the system reliability.', ans: '0.6141', work: 'R = 0.85^3 = 0.6141' },
  { unit: 4, q: 'A unit has a constant hazard rate of 0.04 per hour. Find the probability it fails within 25 hours.', ans: '63.2%', work: 'F(t) = 1 - e^(-0.04 x 25) = 1 - e^(-1) = 0.6321' },
  { unit: 4, q: 'A fleet logs failures at a rate of 0.025 per hour. Find the mean time between failures.', ans: '40 hours', work: 'MTBF = 1 / 0.025 = 40 h' },
  { unit: 4, q: 'A machine has an MTBF of 300 hours and an MTTR of 6 hours. Find its inherent availability.', ans: '98.04%', work: 'A = 300 / (300 + 6) = 0.9804' },
  { unit: 4, q: 'A Weibull life has shape 3 and scale 200 hours. Find the reliability at 100 hours.', ans: '0.8825', work: 'R(100) = e^(-(100/200)^3) = e^(-0.125) = 0.8825' },
  { unit: 4, q: 'For the same Weibull (shape 3, scale 200 hours), find the hazard rate at 100 hours.', ans: '0.00375 per hour', work: 'h(t) = (3/200)(100/200)^2 = 0.015 x 0.25 = 0.00375' },
  { unit: 4, q: 'A unit has a constant hazard rate of 0.08 per hour. Find its reliability at 50 hours.', ans: '0.0183', work: 'R(50) = e^(-0.08 x 50) = e^(-4) = 0.0183' },
  { unit: 4, q: 'A system has two units of reliability 0.95 in active parallel, and that block is in series with a unit of reliability 0.90. Find the system reliability.', ans: '0.8977', work: 'R = [1 - (0.05)^2] x 0.90 = 0.9975 x 0.90 = 0.8977' },
  { unit: 3, q: 'A part has USL 20.5, LSL 18.5 and a process standard deviation of 0.25. Find Cp.', ans: '1.333', work: 'Cp = (20.5 - 18.5) / (6 x 0.25) = 2 / 1.5 = 1.333' },
  { unit: 3, q: 'The same part has a mean of 20.2. Find Cpk.', ans: '0.4', work: 'Cpk = min((20.5-20.2)/(3x0.25), (20.2-18.5)/(3x0.25)) = min(0.4, 2.2667) = 0.4' },
  { unit: 3, q: 'A line runs at availability 0.92, performance 0.88 and quality 0.97. Find the OEE.', ans: '78.53%', work: 'OEE = 0.92 x 0.88 x 0.97 = 0.7853' },
  { unit: 3, q: 'A three-step chain has yields of 0.97, 0.96 and 0.98. Find the chain yield.', ans: '0.9126', work: 'Y = 0.97 x 0.96 x 0.98 = 0.9126' },
  { unit: 3, q: 'A part has a target of 20.00 mm and a loss coefficient of Rs 1,00,000 per mm squared. A part measures 20.06 mm. Find the loss.', ans: 'Rs 360', work: 'L = 1,00,000 x (0.06)^2 = 1,00,000 x 0.0036 = Rs 360' },
  { unit: 5, q: 'A machine has an MTBF of 120 hours and a mean down time of 8 hours. Find its operational availability.', ans: '93.75%', work: 'A = 120 / (120 + 8) = 0.9375' },
  { unit: 5, q: 'A repair takes 2 hours, approval takes 1 hour, a spare takes 3 hours and the crew is free after 0.5 hours. Find the mean down time.', ans: '6.5 hours', work: 'MDT = 2 + 1 + 3 + 0.5 = 6.5 h' },
  { unit: 5, q: 'A failure costs Rs 15,000 and the machine has an MTBF of 250 hours. Planned maintenance every 100 hours costs Rs 4,000. Which is cheaper per hour of uptime, and what is each figure?', ans: 'Planned, Rs 40/h vs Rs 60/h', work: 'Failure cost rate = 15,000 / 250 = Rs 60/h. Planned = 4,000 / 100 = Rs 40/h' },
  { unit: 5, q: 'A monthly inspection takes 20 minutes on a machine with an MTBF of 3,000 hours. How much labour does it cost per year on that machine?', ans: '4 hours', work: '12 x 20 = 240 minutes = 4 h a year' },
  { unit: 1, q: 'A line has 450 productive minutes a day and demand of 180 units. Find the takt time.', ans: '2.5 minutes per unit', work: 'Takt = 450 / 180 = 2.5 min' },
  { unit: 1, q: 'That line runs an operation at 3.0 minutes per unit. How many units a day can it make, and how short is it of demand?', ans: '150 units, short 30', work: '450 / 3.0 = 150 units; demand 180, so short 30' },
  { unit: 1, q: 'Demand is 240 units a day, lead time is 0.5 day and a container holds 40 units. Find the number of kanban cards.', ans: '3 cards', work: 'cards = (240 x 0.5) / 40 = 3' },
  { unit: 1, q: 'A value stream has a lead time of 6 days and actual processing time of 1.5 days. Find the value added ratio.', ans: '25%', work: 'VAR = 1.5 / 6 = 0.25' },
  { unit: 1, q: 'A job spends 300 minutes in its cycle and only 45 minutes are value added. What percentage of the cycle time is waste?', ans: '85%', work: '(300 - 45) / 300 = 0.85' },
  { unit: 2, q: 'Fill weight has a mean of 250 g, a process sigma of 2 g and subgroups of n = 5. Find the control limits.', ans: '247.32 g and 252.68 g', work: 'SE = 2 / sqrt(5) = 0.8944; limits = 250 +/- 3 x 0.8944 = 250 +/- 2.683' },
  { unit: 2, q: 'Defect counts are 120, 60, 30, 15 and 5. At what cumulative share does the vital few end?', ans: '78.3%, after the first two', work: 'Total 230; after 1st 120/230 = 52.2%; after 2nd 180/230 = 78.3%' },
  { unit: 2, q: 'Three consecutive processes each have a yield of 0.99. Find the chain yield.', ans: '0.9703', work: '0.99^3 = 0.9703' },
];
