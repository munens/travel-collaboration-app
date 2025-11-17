interface UserQuestionBubbleProps {
  question: string;
}

const UserQuestionBubble = ({ question }: UserQuestionBubbleProps) => (
  <div className="flex justify-end">
    <div className="bg-blue-500 text-white rounded-lg px-4 py-2 max-w-[80%]">
      <p className="text-sm">{question}</p>
    </div>
  </div>
);

export default UserQuestionBubble;

