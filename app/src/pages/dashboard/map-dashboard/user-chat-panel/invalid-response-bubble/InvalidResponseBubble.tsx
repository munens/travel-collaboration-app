interface InvalidResponseBubbleProps {
  feedback?: string;
}

const InvalidResponseBubble = ({ feedback }: InvalidResponseBubbleProps) => (
  <div className="flex justify-start">
    <div className="bg-orange-500/20 border border-orange-400/50 text-white rounded-lg px-4 py-3 max-w-[90%]">
      <div className="flex items-start gap-2">
        <span className="text-orange-400 text-lg">ℹ️</span>
        <div>
          <p className="text-sm font-semibold mb-1 text-orange-200">
            Invalid Request
          </p>
          <p className="text-sm text-white/90">
            {feedback || "Please ask about places or activities in the area."}
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default InvalidResponseBubble;

