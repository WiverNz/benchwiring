import { MegaCameraFace } from "../shared/megaCameraFace";
import type { FaceProps } from "../shared/drawing";

export default function Face(props: FaceProps) {
  return <MegaCameraFace {...props} title="SPI Camera 5MP-AF" lens={42} />;
}
