import Card from "@/components/ui/Card";

interface AlmanacData {
  solarDate: string;
  weekday: string;
  lunarDate: string;
  lunarYear: string;
  yi: string[];
  ji: string[];
  dayGanzhi: string;
  dayWuxing: string;
  luckyColor: string;
  chong: string;
  jieqi: string;
  pengzu: string;
  dayGod: string;
  dayGodType: string;
  dayGodLuck: string;
  fu: string;
}

export default function AlmanacCard({ data }: { data: AlmanacData }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-amber-900 mb-3">黄历</h2>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <span className="text-amber-800/60">干支：</span>
          <span className="text-amber-900">{data.dayGanzhi}</span>
        </div>
        <div>
          <span className="text-amber-800/60">五行：</span>
          <span className="text-amber-900">{data.dayWuxing}</span>
        </div>
        {data.fu && (
          <div className="col-span-2">
            <span className="text-amber-800/60">三伏：</span>
            <span className="text-amber-900">{data.fu}</span>
          </div>
        )}
        {data.jieqi && (
          <div>
            <span className="text-amber-800/60">节气：</span>
            <span className="text-amber-900">{data.jieqi}</span>
          </div>
        )}
        <div>
          <span className="text-amber-800/60">冲煞：</span>
          <span className="text-amber-900 text-xs">{data.chong}</span>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm text-amber-800/60 mb-1">值神：{data.dayGod}（{data.dayGodType}·{data.dayGodLuck}）</p>
        <p className="text-xs text-amber-800/40 leading-relaxed">{data.pengzu}</p>
      </div>
    </Card>
  );
}
