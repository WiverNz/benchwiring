import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The removable half of the XIAO Sense. It brings a camera socket, a slot for a memory card and a microphone.",
    "Съёмная половина XIAO Sense. На ней разъём камеры, слот карты памяти и микрофон.",
    "Die abnehmbare Hälfte des XIAO Sense. Sie bringt eine Kamerabuchse, einen Steckplatz für eine Speicherkarte und ein Mikrofon.",
    "La mitad desmontable del XIAO Sense. Aporta un zócalo de cámara, una ranura para tarjeta de memoria y un micrófono.",
  ],
  works: [
    "It snaps onto the controller board and takes power and signals from there. Small regulators make the lower voltages of the camera. The picture lines end only here, so they block no pin at the edges of the controller.",
    "Плата защёлкивается на контроллере и берёт оттуда питание и сигналы. Маленькие стабилизаторы делают пониженные напряжения камеры. Линии снимка заканчиваются здесь и не занимают контакты по краям контроллера.",
    "Sie rastet auf der Controller-Platine ein und bezieht von dort Strom und Signale. Kleine Regler erzeugen die niedrigeren Kameraspannungen. Die Bildleitungen enden nur hier und belegen keinen Pin am Rand des Controllers.",
    "Encaja sobre la placa del controlador y toma de allí alimentación y señales. Pequeños reguladores crean las tensiones bajas de la cámara. Las líneas de imagen terminan aquí y no ocupan pines del borde del controlador.",
  ],
  uses: [
    "Adding a camera to a small plant node, or taking it off again when only sensors are needed.",
    "Добавить камеру к маленькому узлу растения или снять её, когда нужны только датчики.",
    "Einem kleinen Pflanzenknoten eine Kamera geben oder sie abnehmen, wenn nur Sensoren gebraucht werden.",
    "Añadir una cámara a un nodo pequeño para plantas, o quitarla cuando solo hacen falta sensores.",
  ],
  care: [
    "Remove all power before you plug it in or take it off. Press evenly, the connector is delicate. The camera gets warm in continuous use. A sensor on the shared card lines needs its own select pin.",
    "Перед установкой и снятием отключите всё питание. Нажимайте ровно: разъём хрупкий. При непрерывной работе камера греется. Датчику на общих с картой линиях нужен отдельный вывод выбора.",
    "Vor dem Aufstecken oder Abnehmen jede Versorgung trennen. Gleichmäßig drücken, der Anschluss ist empfindlich. Im Dauerbetrieb wird die Kamera warm. Ein Sensor an den gemeinsamen Kartenleitungen braucht einen eigenen Auswahlpin.",
    "Quita toda la alimentación antes de montarla o retirarla. Presiona por igual, el conector es delicado. En uso continuo la cámara se calienta. Un sensor en las líneas compartidas con la tarjeta necesita su propio pin de selección.",
  ],
};
