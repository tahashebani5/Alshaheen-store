import Image from "next/image";
import Art from "./Art";

interface Props {
  name: string;
  photo: string | null;
  kind: string;
  paper?: string;
  a?: string;
  b?: string;
  sizes?: string;
}

/** The owner's photo when there is one, otherwise the drawing for that kind of gift. */
export default function ProductPic({ name, photo, kind, paper, a, b, sizes = "(max-width: 600px) 100vw, 300px" }: Props) {
  if (photo) return <Image src={photo} alt={name} fill sizes={sizes} />;
  return <Art kind={kind} paper={paper} a={a} b={b} />;
}
