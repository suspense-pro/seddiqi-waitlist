const PlusIconV2 = ({
    color,
  }: {
    color?: string;
  }) => (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.45333 15.968C2.15669 17.2642 2 18.6138 2 20C2 29.9411 10.0589 38 20 38C29.9411 38 38 29.9411 38 20C38 10.0589 29.9411 2 20 2C14.1214 2 8.90107 4.81803 5.61608 9.17688"
        stroke={color ? color : "#464F4A"}
        strokeWidth="1"
      />
      <path
        d="M20 15V25M15 20H25"
        stroke={color ? color : "#464F4A"}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
  
  export default PlusIconV2;