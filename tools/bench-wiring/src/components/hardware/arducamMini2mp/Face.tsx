import { FifoCameraFace } from "../shared/fifoCameraFace";
import { Mark, type FaceProps } from "../shared/drawing";

export default function Face(props: FaceProps) {
  return <FifoCameraFace {...props} fill="#12487d"><Mark x={77} y={18} size={9}>ArduCAM Mini 2MP Plus</Mark></FifoCameraFace>;
}
