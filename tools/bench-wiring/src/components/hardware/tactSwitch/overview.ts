import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small button on the circuit board. It joins two points as long as somebody presses it, for example to restart a module.",
    "Маленькая кнопка на печатной плате. Пока её держат, она соединяет две точки, например чтобы перезапустить модуль.",
    "Ein kleiner Taster auf der Platine. Solange er gedrückt ist, verbindet er zwei Punkte, zum Beispiel für einen Neustart des Moduls.",
    "Un botón pequeño en la placa. Mientras se pulsa une dos puntos, por ejemplo para reiniciar un módulo.",
  ],
  works: [
    "One side goes to the signal, the other to ground. Pressing pulls the signal low, and a pull-up resistor lifts it again afterwards.",
    "Один контакт идёт к сигналу, другой к земле. При нажатии сигнал становится низким, а затем подтяжка снова поднимает его.",
    "Eine Seite liegt am Signal, die andere an Masse. Drücken zieht das Signal auf Low, danach hebt es ein Pull-up-Widerstand wieder an.",
    "Un lado va a la señal y el otro a masa. Al pulsar, la señal baja, y luego una resistencia pull-up la vuelve a subir.",
  ],
  uses: [
    "Reset at EN and download mode at IO9 of an ESP32-C3 module.",
    "Сброс на EN и режим загрузки на IO9 модуля ESP32-C3.",
    "Reset an EN und Downloadmodus an IO9 eines ESP32-C3-Moduls.",
    "Reinicio en EN y modo de descarga en IO9 de un módulo ESP32-C3.",
  ],
  care: [
    "In a finished product users should not reach these buttons by accident. Test pads can replace them if only service needs them.",
    "В готовом изделии пользователь не должен случайно нажать эти кнопки. Если они нужны только сервису, их заменят контактные площадки.",
    "Im fertigen Produkt sollten Nutzer diese Taster nicht versehentlich erreichen. Für reine Servicezwecke genügen Testpads.",
    "En el producto final nadie debería pulsarlos por accidente. Si solo los usa el servicio técnico, bastan unos pads de prueba.",
  ],
};
