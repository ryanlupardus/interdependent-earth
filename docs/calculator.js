/* Illustrative accounting only; no feasibility certification. */
(function () {
  'use strict';
  function calculate(p) {
    const keys = ['population','floor','energy','materials','water','travel'];
    if (!keys.every(k => typeof p[k] === 'number' && Number.isFinite(p[k]) && p[k] >= 0) || !Number.isSafeInteger(p.population) || p.population <= 0) {
      throw new Error('Enter finite nonnegative values and a positive whole-number population.');
    }
    const n = p.population;
    const values = {
      floor_stock_m2: n * p.floor,
      annual_final_energy_gj: n * p.energy,
      annual_material_footprint_tonnes: n * p.materials,
      annual_direct_household_water_m3: n * p.water * 0.365,
      annual_motorized_passenger_km: n * p.travel
    };
    if (!Object.values(values).every(Number.isFinite)) throw new Error('Result exceeds numeric range.');
    return values;
  }
  if (typeof module === 'object' && module.exports) module.exports = {calculate};
  if (typeof document !== 'undefined') {
    const form = document.getElementById('scenario');
    const fields = ['population','floor','energy','materials','water','travel'];
    const output = {
      floor_stock_m2: ['floor-out',1e9,' billion m²'],
      annual_final_energy_gj: ['energy-out',1e9,' EJ/year'],
      annual_material_footprint_tonnes: ['materials-out',1e9,' billion tonnes/year'],
      annual_direct_household_water_m3: ['water-out',1e9,' km³/year'],
      annual_motorized_passenger_km: ['travel-out',1e12,' trillion passenger-km/year']
    };
    function update() {
      const error = document.getElementById('error');
      try {
        const p = Object.fromEntries(fields.map(k => [k, form.elements.namedItem(k).valueAsNumber]));
        const values = calculate(p);
        for (const [k,[id,scale,unit]] of Object.entries(output)) {
          document.getElementById(id).textContent = (values[k]/scale).toLocaleString('en-US',{maximumSignificantDigits:8}) + unit;
        }
        error.textContent = '';
      } catch(e) {
        error.textContent = e.message;
        for (const [id] of Object.values(output)) document.getElementById(id).textContent = '—';
      }
    }
    form.addEventListener('input',update);
    form.addEventListener('submit',e=>{e.preventDefault();update();});
    form.addEventListener('reset',()=>setTimeout(update,0));
    update();
  }
})();
