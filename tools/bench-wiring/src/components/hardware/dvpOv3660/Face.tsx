import { DvpFace } from "../shared/dvpFace";
import type { FaceProps } from "../shared/drawing";

export default function Face(props: FaceProps) {
  return <DvpFace {...props} sensor="OV3660" head={8} lens={5} />;
}
