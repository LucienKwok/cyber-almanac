import Card from "@/components/ui/Card";

interface YiJiListProps {
  yi: string[];
  ji: string[];
}

export default function YiJiList({ yi, ji }: YiJiListProps) {
  return (
    <Card>
      <div className="flex gap-4">
        {/* 宜 */}
        <div className="flex-1">
          <h3 className="flex items-center gap-1.5 text-base font-semibold mb-2">
            <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">宜</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {yi.length > 0 ? (
              yi.map((item) => (
                <span
                  key={item}
                  className="inline-block px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs"
                >
                  {item}
                </span>
              ))
            ) : (
              <span className="text-xs text-amber-800/40">诸事不宜</span>
            )}
          </div>
        </div>

        {/* 忌 */}
        <div className="flex-1">
          <h3 className="flex items-center gap-1.5 text-base font-semibold mb-2">
            <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">忌</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {ji.length > 0 ? (
              ji.map((item) => (
                <span
                  key={item}
                  className="inline-block px-2.5 py-1 bg-red-50 text-red-700 rounded-full text-xs"
                >
                  {item}
                </span>
              ))
            ) : (
              <span className="text-xs text-amber-800/40">百无禁忌</span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
