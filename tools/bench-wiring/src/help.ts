import { catalog } from "./catalog.ts";
import { control } from "./controls.ts";
import { model, type Device } from "./model.ts";
import { technical, ui, type Language } from "./i18n.ts";

// PDF page numbers count the cover. Text is bundled so help works offline.
type Entry = { page: number } & Record<Language, string>;
const entry = (
  page: number,
  en: string,
  ru: string,
  de: string,
  es: string,
): Entry => ({ page, en, ru, de, es });
const scope: Record<string, Entry> = {
  cursor: entry(
    159,
    "Measures the difference between two points. Put A and B on opposite pulse edges to read the width (ΔX) in Result. ΔY gives the voltage difference. Manual moves cursors freely, Track follows a trace, and XY requires XY mode.",
    "Измеряет разницу между двумя точками. Поставьте A и B на начало и конец импульса. В Result значение ΔX покажет длительность, а ΔY — разность напряжений. В Manual курсоры двигаются вручную, в Track следуют за сигналом. Для XY нужен режим XY.",
    "Misst den Abstand zweier Punkte. A und B an Anfang und Ende eines Impulses setzen. In Result zeigt ΔX die Dauer und ΔY die Spannungsdifferenz. Manual bewegt die Cursor frei, Track folgt der Kurve. XY erfordert den XY-Betrieb.",
    "Mide la diferencia entre dos puntos. Coloca A y B al inicio y al final del pulso. En Result, ΔX indica la duración y ΔY la diferencia de tensión. Manual permite mover los cursores y Track sigue la traza. XY requiere el modo XY.",
  ),
  screen: entry(
    39,
    "Shows traces and settings. Tap a channel or trigger label to open its settings.",
    "Показывает сигналы и настройки. Касание метки канала или запуска открывает его параметры.",
    "Zeigt Kurven und Einstellungen. Kanal- oder Triggerfeld antippen, um die zugehörigen Einstellungen zu öffnen.",
    "Muestra trazas y ajustes. Toca la etiqueta del canal o del disparo para configurarlo.",
  ),
  multi1: entry(
    33,
    "Adjusts the active value or a cursor. With no other assignment it changes trace brightness. Flex Knob sets priority.",
    "Меняет выбранный параметр или двигает курсор. По умолчанию регулирует яркость трассы. Приоритет задаётся в Flex Knob.",
    "Ändert den aktiven Wert oder bewegt einen Cursor. Standardmäßig regelt er die Helligkeit. Flex Knob legt die Priorität fest.",
    "Ajusta el valor activo o un cursor. Por defecto regula el brillo de la traza. Flex Knob fija la prioridad.",
  ),
  multi2: entry(
    33,
    "Moves the second cursor or adjusts the assigned menu value. Flex Knob shows what the knob controls.",
    "Перемещает второй курсор или меняет назначенный параметр меню. Назначение можно проверить в Flex Knob.",
    "Bewegt den zweiten Cursor oder ändert den zugewiesenen Menüwert. Zuordnung unter Flex Knob prüfen.",
    "Mueve el segundo cursor o ajusta el valor asignado. Consulta la asignación en Flex Knob.",
  ),
  measure: entry(
    145,
    "Adds automatic measurements such as frequency or peak-to-peak voltage. Select the source channel and quantity.",
    "Добавляет автоматические измерения, например частоту или размах напряжения. Выберите канал и измеряемую величину.",
    "Fügt automatische Messungen wie Frequenz oder Spitze-Spitze-Spannung hinzu. Kanal und Messgröße wählen.",
    "Añade medidas automáticas como frecuencia o tensión pico a pico. Selecciona canal y magnitud.",
  ),
  analyse: entry(
    34,
    "Opens analysis tools such as the counter, digital voltmeter and waveform recorder.",
    "Открывает инструменты анализа, включая частотомер, цифровой вольтметр и запись осциллограмм.",
    "Öffnet Analysewerkzeuge wie Zähler, Digitalvoltmeter und Kurvenaufzeichnung.",
    "Abre herramientas de análisis como el contador, el voltímetro digital y el registro de formas de onda.",
  ),
  single: entry(
    34,
    "Arms one acquisition. After a trigger the scope finishes the record and stops. Useful for a single startup event.",
    "Ожидает один запуск. После срабатывания триггера осциллограф завершает запись и останавливается. Удобно для однократного события при включении.",
    "Bereitet eine Einzelaufnahme vor. Nach dem Trigger schließt das Gerät die Aufnahme ab und stoppt. Nützlich beim Einschalten.",
    "Prepara una captura única. Tras el disparo completa el registro y se detiene. Útil para observar el arranque.",
  ),
  auto: entry(
    34,
    "Automatically adjusts channel scale, timebase and triggering to find a signal. It can change a prepared setup.",
    "Автоматически подбирает масштаб, развёртку и запуск, чтобы показать сигнал. Может изменить заранее подготовленные настройки.",
    "Passt Skalierung, Zeitbasis und Trigger an das Signal an. Kann vorbereitete Einstellungen ändern.",
    "Ajusta escala, base de tiempos y disparo para mostrar la señal. Puede cambiar la configuración preparada.",
  ),
  runStop: entry(
    34,
    "Starts or stops acquisition. Green means running, red means stopped. A stopped display holds the last capture.",
    "Запускает или останавливает сбор данных. Зелёный — идёт запись, красный — остановлена. После остановки остаётся последний захват.",
    "Startet oder stoppt die Erfassung. Grün bedeutet Betrieb, Rot Stopp. Nach dem Stopp bleibt die letzte Aufnahme sichtbar.",
    "Inicia o detiene la adquisición. Verde indica marcha y rojo parada. Al parar queda la última captura.",
  ),
  default: entry(
    34,
    "Restores default settings after confirmation or a double press. This replaces the current setup.",
    "Возвращает настройки по умолчанию после подтверждения или двойного нажатия. Текущие настройки будут заменены.",
    "Stellt nach Bestätigung oder zweimaligem Drücken die Grundeinstellungen wieder her. Die aktuelle Konfiguration wird ersetzt.",
    "Restaura los ajustes predeterminados al confirmar o pulsar dos veces. Sustituye la configuración actual.",
  ),
  clear: entry(
    34,
    "Clears displayed traces. In RUN, new acquisitions immediately start filling the screen again.",
    "Очищает экран от осциллограмм. В режиме RUN новые записи снова появятся на экране.",
    "Löscht angezeigte Kurven. Im RUN-Betrieb erscheinen wieder neue Aufnahmen.",
    "Borra las trazas visibles. En RUN vuelven a aparecer nuevas capturas.",
  ),
  lock: entry(
    35,
    "Disables touch input to prevent accidental changes. Press again to unlock.",
    "Блокирует сенсорный экран от случайных касаний. Повторное нажатие снимает блокировку.",
    "Sperrt den Touchscreen gegen unbeabsichtigte Eingaben. Erneut drücken zum Entsperren.",
    "Bloquea la pantalla táctil para evitar cambios accidentales. Pulsa de nuevo para desbloquear.",
  ),
  quick: entry(
    35,
    "Runs the assigned shortcut, such as saving a screenshot or waveform. Check Quick Action before pressing.",
    "Выполняет назначенную команду, например сохранение снимка экрана или осциллограммы. Проверьте назначение в Quick Action.",
    "Führt die gewählte Kurzfunktion aus, etwa Bildschirmfoto oder Kurve speichern. Vorher Quick Action prüfen.",
    "Ejecuta el acceso rápido asignado, como guardar una captura o una traza. Comprueba Quick Action antes de pulsar.",
  ),
  verticalPosition: entry(
    36,
    "Moves the selected trace up or down. Press to reset vertical position to zero.",
    "Перемещает выбранную трассу вверх или вниз. Нажатие возвращает вертикальное положение к нулю.",
    "Verschiebt die gewählte Kurve vertikal. Drücken setzt die Position auf null.",
    "Desplaza la traza seleccionada en vertical. Pulsa para volver a cero.",
  ),
  verticalScale: entry(
    36,
    "Sets volts per division for the selected channel. Smaller V/div enlarges the trace. Press to switch fine/coarse adjustment.",
    "Задаёт напряжение на деление для выбранного канала. Чем меньше V/div, тем крупнее сигнал. Нажатие переключает точную и грубую регулировку.",
    "Stellt V/div für den gewählten Kanal ein. Kleinere Werte vergrößern die Kurve. Drücken wechselt zwischen Fein- und Grobeinstellung.",
    "Ajusta V/div del canal seleccionado. Un valor menor amplía la traza. Pulsa para alternar ajuste fino y grueso.",
  ),
  math: entry(
    36,
    "Creates a calculated trace, for example CH1 minus CH2, or a frequency spectrum using FFT.",
    "Строит вычисленную трассу, например CH1 минус CH2, или спектр частот с помощью FFT.",
    "Erzeugt eine berechnete Kurve, etwa CH1 minus CH2, oder ein Frequenzspektrum per FFT.",
    "Crea una traza calculada, como CH1 menos CH2, o un espectro de frecuencias mediante FFT.",
  ),
  ref: entry(
    36,
    "Displays a reference waveform for comparison with the current trace.",
    "Выводит опорную осциллограмму для сравнения с текущим сигналом.",
    "Blendet eine Referenzkurve zum Vergleich mit der aktuellen Kurve ein.",
    "Muestra una forma de onda de referencia para compararla con la traza actual.",
  ),
  horizontalPosition: entry(
    35,
    "Moves the trigger position horizontally to inspect time before or after it. Press to restore its default position.",
    "Смещает точку запуска по горизонтали, чтобы рассмотреть сигнал до или после неё. Нажатие возвращает исходное положение.",
    "Verschiebt die Triggerposition zur Betrachtung der Zeit davor oder danach. Drücken stellt die Ausgangsposition wieder her.",
    "Desplaza el disparo para examinar el tiempo anterior o posterior. Pulsa para recuperar la posición inicial.",
  ),
  timebase: entry(
    35,
    "Sets time per division for all channels. A smaller s/div spreads a short pulse across more of the screen.",
    "Задаёт время на деление для всех каналов. Уменьшите s/div, чтобы растянуть короткий импульс по горизонтали.",
    "Legt die Zeit pro Teilung für alle Kanäle fest. Kleinere s/div dehnen kurze Impulse horizontal.",
    "Fija el tiempo por división para todos los canales. Un valor menor de s/div ensancha los pulsos breves.",
  ),
  menu: entry(
    35,
    "Opens the horizontal and acquisition settings, including the timebase.",
    "Открывает настройки горизонтальной развёртки и сбора данных, включая время на деление.",
    "Öffnet Einstellungen für Zeitbasis und Erfassung.",
    "Abre los ajustes de base de tiempos y adquisición.",
  ),
  navigate: entry(
    36,
    "Selects navigation by time, search event or segment. The arrow keys then move between them.",
    "Выбирает навигацию по времени, найденным событиям или сегментам. Стрелки перемещают между ними.",
    "Wählt Navigation nach Zeit, Suchereignis oder Segment. Die Pfeiltasten wechseln dazwischen.",
    "Selecciona la navegación por tiempo, eventos encontrados o segmentos. Las flechas permiten recorrerlos.",
  ),
  left: entry(
    36,
    "Moves backward in the selected navigation mode.",
    "Перемещает назад по времени, событиям или сегментам в выбранном режиме.",
    "Geht im gewählten Navigationsmodus zurück.",
    "Retrocede en el modo de navegación seleccionado.",
  ),
  right: entry(
    36,
    "Moves forward in the selected navigation mode.",
    "Перемещает вперёд по времени, событиям или сегментам в выбранном режиме.",
    "Geht im gewählten Navigationsmodus vorwärts.",
    "Avanza en el modo de navegación seleccionado.",
  ),
  stop: entry(
    36,
    "Stops navigation or playback of a recorded waveform.",
    "Останавливает навигацию или воспроизведение записанной осциллограммы.",
    "Stoppt die Navigation oder Wiedergabe einer Aufzeichnung.",
    "Detiene la navegación o la reproducción de una captura.",
  ),
  trigger: entry(
    35,
    "Opens the trigger menu. Source selects which signal must meet the trigger condition, independently of the displayed channel.",
    "Открывает меню запуска. В Source задаётся сигнал, по которому сработает триггер. Это может быть другой канал, чем тот, который вы рассматриваете.",
    "Öffnet das Triggermenü. Source bestimmt unabhängig vom betrachteten Kanal das auslösende Signal.",
    "Abre el menú de disparo. Source elige la señal que debe cumplir la condición, independientemente del canal observado.",
  ),
  level: entry(
    35,
    "Sets the trigger threshold. For an edge trigger the source must cross this level in the selected direction. Press for the signal midpoint.",
    "Задаёт порог запуска. При запуске по фронту сигнал должен пересечь порог в выбранном направлении. Нажатие ставит порог посередине размаха сигнала.",
    "Legt die Triggerschwelle fest. Beim Flankentrigger muss das Signal sie in gewählter Richtung kreuzen. Drücken wählt die Signalmitte.",
    "Fija el umbral. En disparo por flanco la señal debe cruzarlo en la dirección elegida. Pulsa para situarlo a mitad de la amplitud.",
  ),
  slope: entry(
    35,
    "For Edge triggering, selects a rising, falling or either edge.",
    "В режиме Edge выбирает запуск по нарастающему, спадающему или любому фронту.",
    "Wählt beim Flankentrigger die steigende, fallende oder beide Flanken.",
    "En modo Edge selecciona flanco ascendente, descendente o ambos.",
  ),
  force: entry(
    35,
    "Forces a trigger without waiting for the configured event. A forced capture cannot confirm the event occurred.",
    "Принудительно запускает захват, не дожидаясь условия. Такая запись не подтверждает, что искомое событие произошло.",
    "Erzwingt eine Auslösung ohne Triggerbedingung. Die Aufnahme bestätigt daher kein Ereignis.",
    "Fuerza el disparo sin esperar la condición. La captura no demuestra que haya ocurrido el evento.",
  ),
  power: entry(
    37,
    "Turns the oscilloscope on or off. The board has a separate power supply.",
    "Включает и выключает осциллограф. Питание платы управляется отдельно.",
    "Schaltet das Oszilloskop ein oder aus. Die Platine wird separat versorgt.",
    "Enciende o apaga el osciloscopio. La placa se alimenta por separado.",
  ),
  COMP: entry(
    30,
    "Provides a square-wave reference for adjusting probe compensation. A correctly compensated probe shows flat pulse tops.",
    "Выход прямоугольного сигнала для компенсации щупа. При правильной настройке вершины импульсов плоские.",
    "Liefert ein Rechtecksignal zum Tastkopfabgleich. Bei korrekter Kompensation sind die Impulsdächer flach.",
    "Proporciona una señal rectangular para compensar la sonda. Un ajuste correcto da pulsos de techo plano.",
  ),
  GND: entry(
    30,
    "Ground contact beside COMP for the probe ground clip during compensation.",
    "Контакт земли рядом с COMP. Сюда подключают зажим земли щупа при компенсации.",
    "Massekontakt neben COMP für die Masseklemme beim Tastkopfabgleich.",
    "Contacto de masa junto a COMP para la pinza de masa durante la compensación.",
  ),
  CH: entry(
    37,
    "Analog BNC input for the probe. Its center carries the signal. The outer shield is earth referenced.",
    "Аналоговый вход BNC для щупа. Сигнал поступает на центральный контакт. Внешний экран связан с защитной землёй.",
    "Analoger BNC-Eingang. Der Mittelkontakt führt das Signal, der Schirm ist geerdet.",
    "Entrada BNC analógica. El contacto central lleva la señal y el blindaje está conectado a tierra.",
  ),
  channel: entry(
    36,
    "Shows or selects this channel for vertical adjustment. Pressing the selected channel key again hides its trace.",
    "Включает канал или выбирает его для регулировки по вертикали. Повторное нажатие на уже выбранный канал скрывает его трассу.",
    "Blendet den Kanal ein oder wählt ihn zur Vertikaleinstellung. Erneutes Drücken des gewählten Kanals blendet ihn aus.",
    "Muestra o selecciona el canal para el ajuste vertical. Pulsar de nuevo el canal seleccionado oculta su traza.",
  ),
  ratio: entry(
    57,
    "Match the channel attenuation to the probe switch. A 10X probe with a 1X channel setting displays one tenth of the actual voltage.",
    "Коэффициент канала должен совпадать с переключателем щупа. При щупе 10X и настройке канала 1X напряжение на экране будет в десять раз меньше действительного.",
    "Teilung an den Tastkopf anpassen. Bei 10X am Tastkopf und 1X am Kanal erscheint nur ein Zehntel der Spannung.",
    "Iguala la atenuación del canal y la sonda. Con la sonda en 10X y el canal en 1X se indica la décima parte de la tensión.",
  ),
};
const probe: Record<string, Entry> = {
  BNC: entry(
    28,
    "The probe plug connects to the selected channel’s BNC input. Align the lugs and turn the locking ring clockwise.",
    "Разъём щупа соединяется с входом BNC выбранного канала. Совместите пазы с выступами и поверните фиксирующее кольцо по часовой стрелке.",
    "Der Tastkopfstecker gehört an den BNC-Eingang des gewählten Kanals. Aussparungen ausrichten und den Ring im Uhrzeigersinn verriegeln.",
    "El conector de la sonda va a la entrada BNC del canal elegido. Alinea las ranuras y gira el anillo en sentido horario.",
  ),
  ratio: entry(
    57,
    "Selects 1X or 10X attenuation at the probe. Set the same ratio in the channel’s Probe menu so voltage readings scale correctly.",
    "Переключает ослабление на самом щупе между 1X и 10X. В меню Probe соответствующего канала укажите тот же коэффициент для правильного отображения напряжения.",
    "Wählt 1X oder 10X am Tastkopf. Für korrekte Spannungswerte im Menü Probe des Kanals denselben Faktor einstellen.",
    "Selecciona la atenuación 1X o 10X en la sonda. Ajusta el mismo factor en el menú Probe del canal para ver la tensión correcta.",
  ),
  tip: entry(
    28,
    "Senses the signal voltage relative to the probe ground clip.",
    "Измерительный наконечник снимает напряжение сигнала относительно зажима земли щупа.",
    "Erfasst die Signalspannung relativ zur Masseklemme des Tastkopfs.",
    "Detecta la tensión de la señal respecto a la pinza de masa.",
  ),
  clip: entry(
    15,
    "The ground clip is earth referenced. Use only a verified earth-compatible ground. A signal or supply pin could be shorted.",
    "Зажим связан с защитной землёй. Используйте только проверенную общую точку, совместимую с заземлением. На сигнальном выводе или шине питания зажим может вызвать короткое замыкание.",
    "Die Masseklemme ist geerdet. Nur mit geprüfter, erdverträglicher Masse verbinden. An Signal oder Versorgung droht Kurzschluss.",
    "La pinza está conectada a tierra. Úsala solo en una masa compatible y verificada. Puede cortocircuitar una señal o alimentación.",
  ),
};
const meter: Record<string, Entry> = {
  display: entry(
    62,
    "Read the unit, decimal point and mode together. H means the reading is held. The illustration shows expected values only.",
    "Сверьте единицу, десятичный разделитель и режим. H означает, что показание зафиксировано. В схеме показан только ожидаемый результат.",
    "Einheit, Dezimalpunkt und Modus prüfen. H bedeutet, dass der Wert gehalten wird. Die Grafik zeigt nur Sollwerte.",
    "Comprueba unidad, decimal y modo. H indica una lectura retenida. El dibujo solo muestra valores esperados.",
  ),
  hold: entry(
    59,
    "Freezes the reading until pressed again. Hold about 2 s to toggle the backlight.",
    "Фиксирует показание до следующего нажатия. Удержание около 2 с включает или выключает подсветку.",
    "Hält den Messwert bis zum nächsten Druck. Etwa 2 s halten, um die Beleuchtung umzuschalten.",
    "Retiene la lectura hasta volver a pulsar. Mantén unos 2 s para cambiar la iluminación.",
  ),
  duty: entry(
    59,
    "Switches between frequency in Hz and duty cycle, the percentage of each period that is high.",
    "Переключает частоту в Hz и коэффициент заполнения — долю периода с высоким уровнем в процентах.",
    "Wechselt zwischen Frequenz in Hz und Tastgrad, dem prozentualen High-Anteil der Periode.",
    "Alterna entre frecuencia en Hz y ciclo de trabajo, el porcentaje del período en nivel alto.",
  ),
  rel: entry(
    59,
    "Uses the current reading as a reference and shows the difference. A long press toggles USB communication.",
    "Принимает текущее показание за точку отсчёта и показывает разность. Долгое нажатие переключает связь по USB.",
    "Nimmt den Messwert als Referenz und zeigt die Differenz. Langes Drücken schaltet die USB-Kommunikation um.",
    "Toma la lectura actual como referencia y muestra la diferencia. Una pulsación larga activa o desactiva la comunicación USB.",
  ),
  max: entry(
    60,
    "Displays the highest or lowest reading recorded since activation. Hold about 2 s to exit.",
    "Показывает максимум или минимум с момента включения функции. Для выхода удерживайте около 2 с.",
    "Zeigt den höchsten oder niedrigsten Wert seit Aktivierung. Zum Beenden etwa 2 s halten.",
    "Muestra el máximo o mínimo desde la activación. Mantén unos 2 s para salir.",
  ),
  range: entry(
    61,
    "At power-up the meter autoranges and the LCD shows AUTO. One press switches to manual ranging and keeps the current range; further presses step through the ranges, e.g. 600 Ω, 6 kΩ, 60 kΩ. Hold about 2 s to return to AUTO. A reading above a manual range shows OL.",
    "При включении прибор сам выбирает диапазон, на дисплее AUTO. Одно нажатие включает ручной режим и оставляет текущий диапазон; следующие нажатия переключают диапазоны, например 600 Ω, 6 kΩ, 60 kΩ. Удержание около 2 с возвращает AUTO. Значение выше ручного диапазона показывается как OL.",
    "Beim Einschalten wählt das Gerät den Bereich automatisch, die Anzeige zeigt AUTO. Ein Druck wechselt zu manueller Bereichswahl und behält den aktuellen Bereich; weitere Drücke schalten durch die Bereiche, z. B. 600 Ω, 6 kΩ, 60 kΩ. Etwa 2 s halten für AUTO. Werte über einem manuellen Bereich zeigen OL.",
    "Al encender, el medidor elige el rango automáticamente y muestra AUTO. Una pulsación pasa a rango manual y conserva el actual; las siguientes recorren los rangos, p. ej. 600 Ω, 6 kΩ, 60 kΩ. Mantén unos 2 s para volver a AUTO. Un valor por encima del rango manual muestra OL.",
  ),
  select: entry(
    61,
    "Cycles through functions at the selected dial position, such as diode and continuity. Check the symbol on the LCD.",
    "Переключает функции выбранного положения, например проверку диода и прозвонку. Смотрите на символ на дисплее.",
    "Wechselt die Funktion der Schalterstellung, etwa Diodentest und Durchgang. Symbol im Display prüfen.",
    "Cambia de función en la posición elegida, por ejemplo diodo y continuidad. Comprueba el símbolo en pantalla.",
  ),
  dial: entry(
    60,
    "Selects the measurement function. Lift the tips before changing modes and check the sockets.",
    "Выбирает вид измерения. Перед переключением снимите щупы с точек измерения и проверьте гнёзда.",
    "Wählt die Messfunktion. Vor dem Umschalten Spitzen abheben und Buchsen prüfen.",
    "Elige la función de medida. Antes de cambiarla retira las puntas y verifica las entradas.",
  ),
  COM: entry(
    60,
    "Common input for the black lead. Voltage readings use this point as their reference.",
    "Общий вход для чёрного провода. Относительно этой точки измеряется напряжение.",
    "Gemeinsamer Eingang für die schwarze Leitung. Bezugspunkt für die Spannungsmessung.",
    "Entrada común para el cable negro. Es la referencia para medir tensión.",
  ),
  VΩ: entry(
    60,
    "Red lead input for voltage, resistance, continuity, frequency, diode and capacitance tests. Current uses separate inputs.",
    "Вход красного провода для напряжения, сопротивления, прозвонки, частоты, проверки диодов и ёмкости. Для тока есть отдельные входы.",
    "Rote Leitung für Spannung, Widerstand, Durchgang, Frequenz, Dioden und Kapazität. Strom hat eigene Buchsen.",
    "Entrada roja para tensión, resistencia, continuidad, frecuencia, diodos y capacitancia. La corriente usa otras entradas.",
  ),
  mA: entry(
    60,
    "Red lead input for µA and mA ranges. It also accepts the positive thermocouple terminal. Never place a current input across a supply.",
    "Вход красного провода для диапазонов µA и mA, а также плюса термопары. Нельзя подключать токовый вход параллельно источнику питания.",
    "Rote Buchse für µA und mA sowie den Pluspol des Thermoelements. Stromeingänge nie parallel zur Versorgung anschließen.",
    "Entrada roja para µA y mA y positivo del termopar. Nunca conectes la entrada de corriente en paralelo a una fuente.",
  ),
  "10A": entry(
    68,
    "Dedicated high-current input. Use in series only and observe the manual’s time limits. Never connect across a supply.",
    "Отдельный вход для больших токов. Только последовательное включение с учётом ограничения времени из инструкции. Не подключайте поперёк источника питания.",
    "Separater Eingang für hohe Ströme. Nur in Reihe und innerhalb der Zeitgrenzen im Handbuch verwenden. Nie parallel zur Versorgung.",
    "Entrada de corriente alta. Solo en serie y respetando los límites de tiempo del manual. Nunca en paralelo con una fuente.",
  ),
  off: entry(
    60,
    "Turns the meter off. Both OFF positions serve this purpose.",
    "Выключает мультиметр. Обе позиции OFF равнозначны.",
    "Schaltet das Messgerät aus. Beide OFF-Stellungen haben diese Funktion.",
    "Apaga el multímetro. Ambas posiciones OFF tienen esta función.",
  ),
  dc: entry(
    66,
    "Measures DC voltage between COM and VΩ. A minus sign means the red tip is at a lower potential than the black one.",
    "Измеряет постоянное напряжение между COM и VΩ. Минус означает, что потенциал красного щупа ниже потенциала чёрного.",
    "Misst Gleichspannung zwischen COM und VΩ. Minus bedeutet niedrigeres Potenzial an der roten Spitze.",
    "Mide tensión continua entre COM y VΩ. El signo negativo indica menor potencial en la punta roja.",
  ),
  ac: entry(
    67,
    "Measures alternating voltage. Use V⎓ for a DC supply rail.",
    "Измеряет переменное напряжение. Для шины постоянного питания нужен режим V⎓.",
    "Misst Wechselspannung. Für eine Gleichspannungsversorgung V⎓ wählen.",
    "Mide tensión alterna. Para alimentación continua usa V⎓.",
  ),
  ohms: entry(
    70,
    "Measures resistance. Remove power and discharge capacitors first. Other paths in the circuit can affect the result.",
    "Измеряет сопротивление. Сначала отключите питание и разрядите конденсаторы. Параллельные цепи могут изменить показание.",
    "Misst Widerstand. Zuerst Stromversorgung trennen und Kondensatoren entladen. Parallelpfade beeinflussen den Wert.",
    "Mide resistencia. Desconecta la alimentación y descarga los condensadores. Los caminos en paralelo pueden alterar la lectura.",
  ),
  continuity: entry(
    73,
    "Checks continuity on an unpowered circuit. Select the sound symbol with Select. The diode symbol instead indicates a diode test.",
    "Проверяет целостность обесточенной цепи. Кнопкой Select выберите значок звука. Значок диода означает другой режим — проверку диодов.",
    "Prüft den Durchgang im spannungsfreien Kreis. Mit Select das Tonsymbol wählen. Das Diodensymbol steht für Diodentest.",
    "Comprueba continuidad sin tensión. Elige el símbolo acústico con Select. El símbolo de diodo indica la prueba de diodos.",
  ),
  hz: entry(
    71,
    "Measures signal frequency. Hz/Duty switches to the duty cycle in percent.",
    "Измеряет частоту сигнала. Hz/Duty переключает на коэффициент заполнения в процентах.",
    "Misst die Signalfrequenz. Hz/Duty schaltet zum Tastgrad in Prozent.",
    "Mide frecuencia. Hz/Duty cambia al ciclo de trabajo en porcentaje.",
  ),
  cap: entry(
    71,
    "Measures capacitance. Disconnect power and fully discharge the capacitor before testing.",
    "Измеряет ёмкость. Отключите питание и полностью разрядите конденсатор перед измерением.",
    "Misst Kapazität. Vorher Versorgung trennen und Kondensator vollständig entladen.",
    "Mide capacitancia. Desconecta la alimentación y descarga completamente el condensador.",
  ),
  temp: entry(
    72,
    "Measures temperature with a thermocouple. Check its polarity and the temperature unit on the display.",
    "Измеряет температуру термопарой. Проверьте полярность и единицу температуры на экране.",
    "Misst Temperatur mit einem Thermoelement. Polarität und Temperatureinheit prüfen.",
    "Mide temperatura con un termopar. Comprueba la polaridad y la unidad indicada.",
  ),
  current: entry(
    68,
    "Measures current in series with the load. Check the input and range. Select switches between AC and DC.",
    "Измеряет ток последовательно с нагрузкой. Проверьте гнездо и диапазон. Select переключает переменный и постоянный ток.",
    "Misst Strom in Reihe zur Last. Buchse und Bereich prüfen. Select wechselt zwischen AC und DC.",
    "Mide corriente en serie con la carga. Verifica entrada y rango. Select alterna entre CA y CC.",
  ),
};
const esp: Record<string, Entry> = {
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
    "IO5 — это GPIO5. Возможны также функции ADC2_CH0, FSPIWP и MTDI. Назначение зависит от прошивки. Фактический уровень при старте по схеме определить нельзя.",
    "IO5 ist GPIO5. Auch ADC2_CH0, FSPIWP oder MTDI sind möglich. Die Firmware bestimmt die Funktion. Der reale Startpegel bleibt zu prüfen.",
    "IO5 corresponde a GPIO5. También admite ADC2_CH0, FSPIWP y MTDI. La función depende del firmware. El diagrama no confirma el nivel al arrancar.",
  ),
  USB: entry(
    0,
    "The Micro-USB port supplies the board and connects the computer through a USB-to-UART bridge. Use only one board power source.",
    "Micro-USB питает плату и связывает её с компьютером через мост USB–UART. Используйте один источник питания платы.",
    "Micro-USB versorgt die Platine und verbindet sie über die USB-UART-Brücke mit dem Rechner. Nur eine Versorgungsquelle nutzen.",
    "Micro-USB alimenta la placa y enlaza el ordenador mediante el puente USB-UART. Usa una sola fuente de alimentación.",
  ),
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
    "Шина питания. Для питания платы выбирают только один вариант — USB, 5V или 3V3. Это не GPIO.",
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
};
const parts: Record<string, Entry> = {
  strip: entry(
    0,
    "The five holes in this strip are internally connected. The center gap separates a–e from f–j.",
    "Пять отверстий этой группы соединены внутри. Центральная канавка разделяет группы a–e и f–j.",
    "Die fünf Kontakte dieser Reihe sind verbunden. Der Mittelsteg trennt a–e von f–j.",
    "Los cinco orificios del grupo están conectados. La ranura central separa a–e de f–j.",
  ),
  rail: entry(
    0,
    "Power distribution strip. Check continuity along the rail. The markings alone do not establish polarity or voltage.",
    "Шина для разводки питания. Проверьте её непрерывность. По одной маркировке нельзя определить фактическую полярность и напряжение.",
    "Stromschiene. Durchgang prüfen. Die Markierung allein belegt weder Polarität noch Spannung.",
    "Carril de alimentación. Comprueba su continuidad. La marca no garantiza la polaridad ni la tensión real.",
  ),
  resistor: entry(
    0,
    "A resistor has two interchangeable leads. When used as a pull-down it biases an undriven input toward ground.",
    "Выводы резистора равнозначны. При подтяжке к земле резистор удерживает вход вблизи нуля, когда его не задаёт другой источник.",
    "Die Anschlüsse sind austauschbar. Als Pulldown zieht der Widerstand einen ungetriebenen Eingang gegen Masse.",
    "Los terminales son intercambiables. Como resistencia a masa mantiene cerca de cero una entrada sin señal activa.",
  ),
  post: entry(
    0,
    "The inserted leg and the exposed test end are the same conductor. The exposed end is the probe contact.",
    "Вставленная ножка и открытый конец перемычки соединены. Открытый конец служит точкой касания щупа.",
    "Steckkontakt und freies Ende sind leitend verbunden. Das freie Ende ist der Messpunkt.",
    "La pata insertada y el extremo libre son el mismo conductor. El extremo libre es el punto de prueba.",
  ),
};

export function helpFor(device: Device, key: string, language: Language) {
  const m = model(device),
    pin = m.pins.find((p) => p.id === key);
  const title = control(device.type, key)?.label;
  const heading = title
    ? technical(title)
    : pin
      ? [pin.label, pin.id === pin.label ? "" : pin.id, technical(pin.signal)]
          .filter(Boolean)
          .join(" · ")
      : key;
  let source = m.url;
  let texts: Record<string, Entry> = {};
  let topic = key;
  switch (device.type) {
    case "scope":
      texts = scope;
      topic = key
        .replace(/^(channel|ratio|CH)[1-4]$/, "$1")
        .replace(/^scale[1-4]$/, "verticalScale");
      break;
    case "probe":
      texts = probe;
      source = catalog.scope.url;
      break;
    case "meter":
      texts = meter;
      topic = key
        .replace(/^dial\.(uA|mA|10A)$/, "current")
        .replace(/^dial\./, "")
        .replace(/^bottomOff$/, "off");
      break;
    case "esp":
      texts = esp;
      if (pin) {
        if (key === "J1.7" || key === "J3.10") topic = key;
        else if (pin.label === "IO9") topic = "BOOT";
        else if (["IO2", "IO8"].includes(pin.label)) topic = "strap";
        else if (["IO18", "IO19"].includes(pin.label)) topic = "nativeUsb";
        else if (pin.volts) topic = "rail";
        else topic = pin.label.startsWith("IO") ? "gpio" : pin.label;
      }
      break;
    case "prt12615":
    case "mb102":
    case "bb830":
      texts = parts;
      topic = /^[TB]/.test(key) ? "rail" : "strip";
      break;
    case "resistor":
      texts = parts;
      topic = "resistor";
      source = "https://learn.sparkfun.com/tutorials/resistors/all";
      break;
    case "post":
      texts = parts;
      topic = "post";
      break;
    case "usb":
      texts = esp;
      topic = "USB";
      source = catalog.esp.url;
      break;
  }
  const info = Object.hasOwn(texts, topic) ? texts[topic] : undefined;
  const text = info?.[language] || (m.note && ui(m.note));
  if (!text) return;
  return {
    heading,
    text,
    source: info?.page && source ? source + "#page=" + info.page : source,
  };
}
