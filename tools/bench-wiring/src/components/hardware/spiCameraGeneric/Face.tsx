import { FifoCameraFace } from "../shared/fifoCameraFace";
import { Mark, type FaceProps } from "../shared/drawing";

export default function Face(props: FaceProps) {
  return <FifoCameraFace {...props} fill="#3d4a57" dashed><Mark x={77} y={18} size={9}>SPI CAM · VERIFY PINS</Mark></FifoCameraFace>;
}
