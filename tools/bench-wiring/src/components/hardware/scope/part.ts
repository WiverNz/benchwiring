import { definePart, pin } from "../shared/contract.ts";
import { help } from "./help.ts";
import { panel } from "./panel.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "scope",
  mpn: ["DHO814"],
  name: "RIGOL DHO814",
  url: "https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf",
  box: [328, 206],
  // Positions come from the front panel.
  pins: [
    ...[1, 2, 3, 4].map((i) => pin("CH" + i, 0, 0, "BNC input · shell to protective earth")),
    pin("COMP", 0, 0, panel.controls.COMP.label),
    pin("GND", 0, 0, panel.controls.GND.label, "GND", { volts: 0, domain: "earth" }),
  ],
  panel,
  help,
  instrument: true,
  lens: 284,
  size: { mm: [265, 161], source: "compact", ref: "Reduced by design" },
  about: {
    manufacturer: "RIGOL",
    model: "DHO814",
    category: "measurement",
    level: "physical",
    supply: "Bench instrument",
    limitations: "Primary. BNC shells share protective earth. Low voltage only. No rear LAN or USB controls.",
  },
  caption: "Four channels",
  overview,
  texts: {
    "Four channels": ["Четыре канала", "Vier Kanäle", "Cuatro canales"],
    "BNC input · shell to protective earth": ["Вход BNC · корпус соединён с защитной землёй", "BNC-Eingang · Schirm an Schutzleiter", "Entrada BNC · blindaje a tierra de protección"],
    "Compensation signal output": ["Выход сигнала компенсации", "Kompensationsausgang", "Salida de compensación"],
    "Compensation ground": ["Земля выхода компенсации", "Masse des Kompensationsausgangs", "Masa de compensación"],
    "Touchscreen · expected trace": ["Сенсорный экран · ожидаемая осциллограмма", "Touchscreen · erwartete Kurve", "Pantalla táctil · traza esperada"],
    "Multipurpose 1 · Intensity": ["Регулятор 1 · яркость", "Mehrzweckknopf 1 · Intensität", "Mando 1 · intensidad"],
    "Multipurpose 2": ["Многофункциональный регулятор 2", "Mehrzweckknopf 2", "Mando multifunción 2"],
    "RUN / STOP": ["RUN / STOP · пуск и остановка", "RUN / STOP · Start und Stopp", "RUN / STOP · iniciar y detener"],
    "Touch Lock": ["Touch Lock · блокировка экрана", "Touch Lock · Touchsperre", "Touch Lock · bloqueo táctil"],
    "Vertical POSITION": ["POSITION · смещение по вертикали", "Vertikale Position", "Posición vertical"],
    "Vertical SCALE": ["SCALE · масштаб по вертикали", "Vertikalmaßstab", "Escala vertical"],
    "Horizontal POSITION": ["POSITION · смещение по горизонтали", "Horizontale Position", "Posición horizontal"],
    "Horizontal SCALE · time/div": ["SCALE · время на деление", "Zeitbasis · Zeit/Div.", "Escala horizontal · tiempo/div"],
    "Horizontal Menu": ["Меню развёртки", "Horizontalmenü", "Menú horizontal"],
    "Navigate left": ["Перейти влево", "Nach links", "Ir a la izquierda"],
    "Navigation stop": ["Остановить навигацию", "Navigation anhalten", "Detener navegación"],
    "Navigate right": ["Перейти вправо", "Nach rechts", "Ir a la derecha"],
    "Trigger · Source": ["Trigger · источник запуска", "Trigger · Quelle", "Trigger · fuente de disparo"],
    "Trigger LEVEL": ["LEVEL · уровень запуска", "LEVEL · Triggerpegel", "LEVEL · nivel de disparo"],
    "Slope · Edge trigger": ["Slope · фронт запуска", "Slope · Triggerflanke", "Slope · flanco de disparo"],
  },
});
