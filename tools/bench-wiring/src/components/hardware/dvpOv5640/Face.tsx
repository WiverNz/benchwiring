import { DvpFace } from "../shared/dvpFace";
import type { FaceProps } from "../shared/drawing";

export default function Face(props: FaceProps) {
  return <DvpFace {...props} sensor="OV5640" head={8.5} lens={6.5} />;
}
