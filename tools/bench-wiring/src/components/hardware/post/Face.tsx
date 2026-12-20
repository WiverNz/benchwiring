// One end of a male-to-male jumper: metal above and below a light housing, so
// it does not pass for the dark female housing that may be pushed onto it.
export default function Face() {
  return (
    <>
      <path d="M8 1V31" stroke="#6b4a12" strokeWidth="6" />
      <path d="M8 1V31" stroke="#f0c05a" strokeWidth="3.6" />
      <rect x="1.5" y="10" width="13" height="12" fill="#eef2f5" stroke="#44525f" rx="2" />
      <path d="M4.5 13.5H11.5M4.5 18.5H11.5" stroke="#8796a3" strokeWidth="1.2" />
    </>
  );
}
