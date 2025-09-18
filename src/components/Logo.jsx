const Logo = ({ size = 16 }) => {
  return (
    <figure className="flex flex-col items-center justify-center">
      <img
        src="/logo.png"
        alt="Nicaragua Cervecera Logo"
        className={`object-contain size-${size}`}
      />
      <figcaption className="sr-only">Nicaragua Cervecera Logo</figcaption>
    </figure>
  );
};

export default Logo;
