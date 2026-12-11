// Brand look: g grille, l headlights, tl taillights, rim wheel style, rc rim colour,
// cal brake caliper colour, ex signature detail.
export const BRANDS = {
 'Audi':{g:'single',l:'slim',rim:'five',cal:'#c8102e'},
 'BMW':{g:'kidney',l:'angel',rim:'y',cal:'#2a6fdb'},
 'Mercedes':{g:'mesh',l:'slim',rim:'multi',cal:'#c8102e'},
 'Porsche':{g:'none',l:'round',rim:'five',cal:'#e0262b'},
 'Volkswagen':{g:'bar',l:'slim',rim:'multi',cal:'#c8102e'},
 'Ferrari':{g:'mesh',l:'angular',tl:'round',rim:'five',cal:'#f2c200',ex:'intake'},
 'Lamborghini':{g:'mesh',l:'y',rim:'y',rc:'#3a3d44',cal:'#f2c200',ex:'hex'},
 'Pagani':{g:'mesh',l:'round',tl:'round',rim:'multi'},
 'Alfa Romeo':{g:'shield',l:'slim',rim:'five',cal:'#c8102e'},
 'Abarth':{g:'mesh',l:'round',rim:'five',cal:'#c8102e',ex:'stripe'},
 'Lancia':{g:'mesh',l:'square',rim:'five',ex:'stripe'},
 'Fiat':{g:'bar',l:'round',rim:'multi'},
 'Maserati':{g:'mesh',l:'slim',rim:'multi',cal:'#1f3f8a',ex:'ports'},
 'McLaren':{g:'none',l:'angular',rim:'multi',rc:'#3a3d44',cal:'#ff7a00',ex:'intake'},
 'Aston Martin':{g:'mesh',l:'slim',rim:'multi',ex:'gill'},
 'Jaguar':{g:'mesh',l:'slim',rim:'five'},
 'Land Rover':{g:'bar',l:'square',rim:'five'},
 'Range Rover':{g:'mesh',l:'slim',rim:'multi'},
 'Mini':{g:'mesh',l:'round',rim:'five',ex:'roof'},
 'Lotus':{g:'none',l:'round',rim:'five'},
 'Rolls-Royce':{g:'tall',l:'slim',rim:'disc',ex:'coach'},
 'Bentley':{g:'mesh',l:'round',rim:'multi'},
 'Toyota':{g:'mesh',l:'angular',rim:'five'},
 'Lexus':{g:'single',l:'angular',rim:'multi'},
 'Nissan':{g:'mesh',l:'angular',tl:'round',rim:'multi'},
 'Honda':{g:'mesh',l:'angular',rim:'five',cal:'#c8102e'},
 'Mazda':{g:'mesh',l:'slim',rim:'five'},
 'Mitsubishi':{g:'mesh',l:'angular',rim:'five',cal:'#c8102e',ex:'wing'},
 'Subaru':{g:'mesh',l:'angular',rim:'five',rc:'#c8a24a',ex:'wing'},
 'Hyundai':{g:'mesh',l:'slim',rim:'five'},
 'Kia':{g:'mesh',l:'slim',rim:'multi'},
 'Genesis':{g:'single',l:'slim',rim:'multi'},
 'Ford':{g:'mesh',l:'angular',rim:'five',ex:'stripe'},
 'Chevrolet':{g:'bar',l:'angular',rim:'five',ex:'stripe'},
 'Dodge':{g:'mesh',l:'slim',rim:'five',rc:'#3a3d44',ex:'stripe'},
 'Ram':{g:'tall',l:'angular',rim:'five'},
 'Jeep':{g:'slots',l:'round',rim:'five'},
 'Cadillac':{g:'tall',l:'square',rim:'multi'},
 'Tesla':{g:'none',l:'slim',rim:'turbine'},
 'Rivian':{g:'none',l:'round',rim:'turbine'},
 'Bugatti':{g:'horseshoe',l:'slim',rim:'multi',ex:'cline'},
 'Peugeot':{g:'mesh',l:'angular',rim:'five'},
 'Renault':{g:'mesh',l:'angular',rim:'five'},
 'Alpine':{g:'none',l:'round',rim:'five'},
 'Citroën':{g:'bar',l:'slim',rim:'five'},
 'Koenigsegg':{g:'none',l:'slim',rim:'multi',ex:'intake'},
 'Volvo':{g:'bar',l:'slim',rim:'five'},
 'Polestar':{g:'none',l:'slim',rim:'turbine'},
 'Škoda':{g:'bar',l:'angular',rim:'five'},
 'Dacia':{g:'bar',l:'square',rim:'five'},
 'Opel':{g:'bar',l:'slim',rim:'five'},
 'Caterham':{g:'mesh',l:'round',rim:'five'},
 'Datsun':{g:'mesh',l:'round',rim:'five'},
 'Suzuki':{g:'mesh',l:'round',rim:'five'},
 'Saab':{g:'bar',l:'square',rim:'turbine'},
 'Lucid':{g:'none',l:'slim',rim:'turbine'},
 'Cupra':{g:'mesh',l:'angular',rim:'y',cal:'#c87a3a'},
 'SEAT':{g:'mesh',l:'angular',rim:'five'},
 'BYD':{g:'none',l:'slim',rim:'turbine'},
 'Xiaomi':{g:'none',l:'slim',rim:'turbine',cal:'#f2c200'},
 'Lada':{g:'bar',l:'round',rim:'five'},
 'Shelby':{g:'mesh',l:'round',rim:'five',ex:'stripe'},
 'MG':{g:'chrome',l:'round',rim:'wire'},
 'Pontiac':{g:'slots',l:'square',rim:'five',ex:'stripe'},
 'Hummer':{g:'slots',l:'round',rim:'five'}
};

// Cars that had pop-up headlights.
export const POPUP_LIGHTS = /MX-5 Miata NA|RX-7|AE86|NSX NA1|F40|Testarossa|Countach|Corvette C2|Corvette C3|Diablo|2000GT|MR2|XJ220|3000GT|Calibra|944|Supra A70|Corvette C4|Trans Am|Esprit/;

const DEFAULT_LOOK = { g: 'mesh', l: 'slim', rim: 'five' };

// The longest brand name that starts the car's name wins (so "Range Rover" beats "Land Rover" etc.).
export function brandOf(car) {
  const key = Object.keys(BRANDS)
    .filter(k => car.n.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];
  return key ? BRANDS[key] : DEFAULT_LOOK;
}
