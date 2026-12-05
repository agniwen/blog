export function Background() {
  return (
    <div
      className='pointer-events-none fixed inset-0 z-9999 select-none dark:opacity-[0.02]!'
      style={{
        opacity: 0.05,
        backgroundImage: "url('/noise.png')",
        backgroundRepeat: 'repeat',
      }}
    />
  );
}
