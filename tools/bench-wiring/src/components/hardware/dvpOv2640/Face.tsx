import { DvpFace } from "../shared/dvpFace";
import type { FaceProps } from "../shared/drawing";

export default function Face(props: FaceProps) {
  return <DvpFace {...props} sensor="OV2640" head={8} lens={5} />;
}
