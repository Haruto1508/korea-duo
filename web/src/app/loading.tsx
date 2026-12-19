export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white p-6">
      <div className="flex h-20 w-20 animate-bounce items-center justify-center rounded-3xl bg-[#58cc02] text-4xl font-black text-white shadow-[0_6px_0_#46a302]">
        한
      </div>
      <p className="mt-5 text-lg font-black text-[#3c3c3c]">HanjaDuo đang tải dữ liệu...</p>
      <div className="mt-3 h-3 w-48 overflow-hidden rounded-full bg-[#e5e5e5]">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#58cc02]" />
      </div>
    </div>
  );
}
