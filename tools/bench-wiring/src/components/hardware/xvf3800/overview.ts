import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A microphone with four capsules and its own voice processor. It picks up speech across a room and reduces echo and noise.",
    "Микрофон с четырьмя капсюлями и собственным процессором речи. Он слышит голос через всю комнату и подавляет эхо и шум.",
    "Ein Mikrofon mit vier Kapseln und eigenem Sprachprozessor. Es erfasst Sprache im ganzen Raum und mindert Echo und Rauschen.",
    "Un micrófono con cuatro cápsulas y su propio procesador de voz. Capta la voz en toda la habitación y reduce el eco y el ruido.",
  ],
  works: [
    "The chip compares the four microphones, finds the direction of the voice and focuses on it. A computer sees a normal USB sound device.",
    "Микросхема сравнивает четыре микрофона, определяет направление голоса и выделяет его. Компьютер видит обычное звуковое USB-устройство.",
    "Der Chip vergleicht die vier Mikrofone, bestimmt die Richtung der Stimme und hebt sie hervor. Ein Computer sieht ein normales USB-Audiogerät.",
    "El chip compara los cuatro micrófonos, encuentra la dirección de la voz y se centra en ella. El ordenador ve un dispositivo de sonido USB normal.",
  ],
  uses: [
    "Voice control, conference devices and speech recognition at a distance of up to 5 m.",
    "Голосовое управление, устройства для конференций и распознавание речи на расстоянии до 5 м.",
    "Sprachsteuerung, Konferenzgeräte und Spracherkennung aus bis zu 5 m Entfernung.",
    "Control por voz, equipos de conferencia y reconocimiento de voz a una distancia de hasta 5 m.",
  ],
  care: [
    "The features depend on the firmware. The microphone openings must stay clear. Connect a speaker only to SPK and headphones or an amplifier to AUX.",
    "Возможности зависят от прошивки. Не закрывайте отверстия микрофонов. Динамик подключайте только к SPK, а наушники или усилитель - к AUX.",
    "Der Funktionsumfang hängt von der Firmware ab. Die Mikrofonöffnungen müssen frei bleiben. Lautsprecher nur an SPK, Kopfhörer oder Verstärker an AUX anschließen.",
    "Las funciones dependen del firmware. No tapes los orificios de los micrófonos. Conecta un altavoz solo a SPK y los auriculares o un amplificador a AUX.",
  ],
};
