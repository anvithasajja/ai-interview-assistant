import { Tag } from 'antd'
export default function TimerBadge({ seconds, dangerAt=10 }: { seconds:number; dangerAt?:number }) {
  const color = seconds <= dangerAt ? 'red' : 'blue'
  return <Tag color={color} style={{ fontSize: 12 }}>{seconds}s</Tag>
}
