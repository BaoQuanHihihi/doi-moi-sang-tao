import { DEMO_EMAIL, type Tutor } from '@dvs/shared'
import { PageHeader } from '@/components/layout/PageHeader'
import { AiInfo } from './AiInfo'
import { DemoReset } from './DemoReset'
import { ProfileForm } from './ProfileForm'
import { SettingsSection } from './SettingsSection'
import { ThemeChoice } from './ThemeChoice'

export function SettingsPage({ tutor }: { tutor: Tutor }) {
  return (
    <>
      <PageHeader title="Cài đặt" />
      <div className="divide-y divide-rule rounded-sheet border border-rule bg-sheet shadow-sheet">
        <SettingsSection
          title="Hồ sơ gia sư"
          description="Tên hiện trên nhãn vở. Xưng hô được dùng khi viết báo cáo cho phụ huynh."
        >
          <ProfileForm tutor={tutor} />
        </SettingsSection>
        <SettingsSection title="Màu nền" description="Lưu trên trình duyệt này.">
          <ThemeChoice />
        </SettingsSection>
        <SettingsSection
          title="Chế độ AI"
          description="Chỉ xem. Chế độ được chọn theo API key trên máy chủ."
        >
          <AiInfo />
        </SettingsSection>
        {tutor.email === DEMO_EMAIL && (
          <SettingsSection
            title="Dữ liệu dùng thử"
            description="Đưa tài khoản dùng thử về như lúc đầu."
          >
            <DemoReset />
          </SettingsSection>
        )}
      </div>
    </>
  )
}
