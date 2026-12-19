import { entry, microUsb, type Help } from "../shared/help.ts";

export const help: Help = {
  topic(key, pin) {
    if (!pin || key === "J1.7" || key === "J3.10") return key;
    if (pin.label === "IO9") return "BOOT";
    if (["IO2", "IO8"].includes(pin.label)) return "strap";
    if (["IO18", "IO19"].includes(pin.label)) return "nativeUsb";
    if (pin.volts) return "rail";
    return pin.label.startsWith("IO") ? "gpio" : pin.label;
  },
  texts: {
    nativeUsb: entry(
      0,
      "Native USB data line on the ESP32-C3. The board’s Micro-USB socket instead communicates via its USB-to-UART bridge.",
      "Линия данных встроенного USB контроллера ESP32-C3. Разъём Micro-USB на этой плате передаёт данные через отдельный мост USB–UART.",
      "Datenleitung des internen USB-Controllers. Die Micro-USB-Buchse der Platine nutzt dagegen die USB-UART-Brücke.",
      "Línea de datos del USB integrado del ESP32-C3. El conector Micro-USB de la placa usa un puente USB-UART independiente.",
    ),

    RST: entry(
      0,
      "Restarts the ESP32-C3 without unplugging USB. It does not erase flash. Leave BOOT released for a normal restart. Holding BOOT during reset requests download mode.",
      "Перезапускает ESP32-C3 без отключения USB. Прошивка сохраняется. Для обычного перезапуска оставьте BOOT отпущенной. Если удерживать BOOT при сбросе, плата перейдёт в режим загрузки прошивки.",
      "Startet den ESP32-C3 ohne Trennen von USB neu. Der Flash bleibt erhalten. Für normalen Start BOOT loslassen. BOOT beim Reset gedrückt halten, um den Downloadmodus anzufordern.",
      "Reinicia el ESP32-C3 sin desconectar el USB ni borrar el firmware. Para un arranque normal deja BOOT suelto. Mantener BOOT durante el reinicio solicita el modo de descarga.",
    ),
    BOOT: entry(
      0,
      "Selects download mode at reset. Holding BOOT pulls GPIO9 low. Hold BOOT and press Reset to enter the serial bootloader.",
      "Выбирает режим загрузки при сбросе. Нажатая BOOT удерживает GPIO9 на низком уровне. Удержание BOOT при нажатии RST запускает последовательный загрузчик.",
      "Wählt beim Reset den Downloadmodus. BOOT zieht GPIO9 auf Low. BOOT halten und Reset drücken, um den seriellen Bootloader zu starten.",
      "Selecciona el modo de descarga al reiniciar. BOOT lleva GPIO9 a nivel bajo. Mantén BOOT y pulsa RST para iniciar el cargador serie.",
    ),
    "J1.7": entry(
      0,
      "CHIP_PU (EN) is the reset input. Low holds the chip in reset. Releasing it allows startup. This is separate from the GPIO pins.",
      "Вход сброса CHIP_PU (EN). Низкий уровень удерживает чип в сбросе. После отпускания начинается запуск. Это отдельный вход, его нельзя использовать как обычный GPIO.",
      "Reset-Eingang CHIP_PU (EN). Low hält den Chip im Reset. Nach dem Loslassen startet er. Kein normaler GPIO.",
      "Entrada de reinicio CHIP_PU (EN). Un nivel bajo mantiene el chip en reinicio. Al liberarlo puede arrancar. No es un GPIO normal.",
    ),
    "J3.10": entry(
      0,
      "IO5 is GPIO5. It can also serve as ADC2_CH0, FSPIWP or MTDI. Firmware determines the function. The diagram does not establish its boot level.",
      "IO5 - это GPIO5. Возможны также функции ADC2_CH0, FSPIWP и MTDI. Назначение зависит от прошивки. Фактический уровень при старте по схеме определить нельзя.",
      "IO5 ist GPIO5. Auch ADC2_CH0, FSPIWP oder MTDI sind möglich. Die Firmware bestimmt die Funktion. Der reale Startpegel bleibt zu prüfen.",
      "IO5 corresponde a GPIO5. También admite ADC2_CH0, FSPIWP y MTDI. La función depende del firmware. El diagrama no confirma el nivel al arrancar.",
    ),
    USB: microUsb,
    strap: entry(
      0,
      "This pin is sampled during startup or reset. External circuitry can change the boot configuration.",
      "Уровень этого вывода считывается при включении или сбросе. Внешняя цепь может изменить конфигурацию запуска.",
      "Dieser Pin wird beim Einschalten oder Reset abgetastet. Externe Schaltungen können die Startkonfiguration ändern.",
      "El nivel se lee al encender o reiniciar. El circuito externo puede cambiar la configuración de arranque.",
    ),
    GND: entry(
      0,
      "Shared board return and reference for measuring logic voltages. Check ground domains before connecting other equipment.",
      "Общий провод платы и точка отсчёта логических напряжений. Перед подключением приборов сверьте цепи земли.",
      "Gemeinsamer Rückleiter und Bezugspunkt für Logikspannungen. Vor dem Anschluss Massebereiche prüfen.",
      "Retorno común y referencia para tensiones lógicas. Comprueba los dominios de masa antes de conectar instrumentos.",
    ),
    rail: entry(
      0,
      "Supply rail, not a GPIO. The board supports one power source at a time via USB, 5V or 3V3.",
      "Шина питания. Для питания платы выбирают только один вариант - USB, 5V или 3V3. Это не GPIO.",
      "Versorgungsschiene, kein GPIO. Nur eine Quelle über USB, 5V oder 3V3 verwenden.",
      "Línea de alimentación, no GPIO. Usa solo una fuente a la vez por USB, 5V o 3V3.",
    ),
    TX: entry(
      0,
      "UART0 transmits serial data here. This interface is also connected to the USB-to-UART bridge.",
      "Выход передачи данных UART0. Интерфейс также соединён с мостом USB–UART.",
      "Hier sendet UART0 serielle Daten. Die Schnittstelle ist auch mit der USB-UART-Brücke verbunden.",
      "UART0 transmite datos serie por este pin. La interfaz también se conecta al puente USB-UART.",
    ),
    RX: entry(
      0,
      "UART0 receives serial data here. This interface is also connected to the USB-to-UART bridge.",
      "Вход приёма данных UART0. Интерфейс также соединён с мостом USB–UART.",
      "Hier empfängt UART0 serielle Daten. Die Schnittstelle ist auch mit der USB-UART-Brücke verbunden.",
      "UART0 recibe datos serie por este pin. La interfaz también se conecta al puente USB-UART.",
    ),
    gpio: entry(
      0,
      "Programmable input or output. Check the firmware configuration and alternate functions in the pin table.",
      "Программируемый вход или выход. Проверьте конфигурацию прошивки и альтернативные функции в таблице выводов.",
      "Programmierbarer Ein- oder Ausgang. Firmware und alternative Funktionen in der Pin-Tabelle prüfen.",
      "Entrada o salida programable. Comprueba la configuración del firmware y las funciones alternativas en la tabla de pines.",
    ),
  },
};
