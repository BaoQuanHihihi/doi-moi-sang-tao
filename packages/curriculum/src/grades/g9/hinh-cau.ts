import type { TopicDef } from '../../types'

const r = String.raw

export const hinhCau: TopicDef = {
  slug: 'hinh-cau',
  title: 'Hình cầu',
  skills: [
    {
      slug: 'dien-tich-mat-cau',
      title: 'Tính diện tích mặt cầu',
      description: r`Dùng $S = 4\pi R^2$ (hoặc $S = \pi d^2$ với $d$ là đường kính).`,
      examplePattern: r`Tính diện tích mặt cầu có đường kính $10$ cm.`,
      errors: [
        {
          slug: 'dung-duong-kinh-voi-4pi',
          label: 'Dùng đường kính trong công thức 4πR²',
          wrongExample: r`$S = 4\pi \cdot 10^2 = 400\pi \text{ cm}^2$`,
          tip: r`$R = 5$ cm: $S = 4\pi \cdot 25 = 100\pi \text{ cm}^2$ (hoặc $\pi d^2 = 100\pi$).`,
        },
        {
          slug: 'nham-dien-tich-hinh-tron',
          label: 'Dùng diện tích hình tròn cho mặt cầu',
          wrongExample: r`$S = \pi R^2 = 25\pi \text{ cm}^2$`,
          tip: r`Diện tích mặt cầu gấp $4$ lần diện tích hình tròn lớn: $S = 4\pi R^2 = 100\pi \text{ cm}^2$.`,
        },
      ],
    },
    {
      slug: 'the-tich',
      title: 'Tính thể tích hình cầu',
      description: r`Dùng $V = \frac{4}{3}\pi R^3$.`,
      examplePattern: r`Tính thể tích hình cầu bán kính $3$ cm.`,
      errors: [
        {
          slug: 'quen-he-so',
          label: 'Quên hệ số 4/3',
          wrongExample: r`$V = \pi \cdot 3^3 = 27\pi \text{ cm}^3$`,
          tip: r`$V = \frac{4}{3}\pi R^3 = \frac{4}{3}\pi \cdot 27 = 36\pi \text{ cm}^3$.`,
        },
        {
          slug: 'binh-phuong-thay-lap-phuong',
          label: 'Dùng R² thay vì R³',
          wrongExample: r`$V = \frac{4}{3}\pi \cdot 3^2 = 12\pi \text{ cm}^3$`,
          tip: r`Thể tích là đại lượng ba chiều nên dùng $R^3$: $36\pi \text{ cm}^3$.`,
        },
      ],
    },
    {
      slug: 'tim-ban-kinh',
      title: 'Tìm bán kính khi biết diện tích mặt cầu hoặc thể tích',
      description: r`Giải $4\pi R^2 = S$ hoặc $\frac{4}{3}\pi R^3 = V$ để tìm $R$.`,
      examplePattern: r`Một quả bóng hình cầu có diện tích mặt cầu $144\pi \text{ cm}^2$. Tính bán kính quả bóng.`,
      errors: [
        {
          slug: 'nhan-thay-chia',
          label: 'Nhân thay vì chia khi tìm R²',
          wrongExample: r`$4\pi R^2 = 144\pi \Rightarrow R^2 = 144 \cdot 4$`,
          tip: r`Chia hai vế cho $4\pi$: $R^2 = 36$.`,
        },
        {
          slug: 'quen-khai-can',
          label: 'Quên khai căn ở bước cuối',
          wrongExample: r`$R^2 = 36 \Rightarrow R = 36$ cm`,
          tip: r`$36$ là $R^2$: $R = \sqrt{36} = 6$ cm.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế về hình cầu',
      description: r`Tính vật liệu, thể tích của quả bóng, bồn chứa dạng hình cầu hoặc nửa hình cầu; đổi đơn vị phù hợp.`,
      examplePattern: r`Một bể chứa có dạng nửa hình cầu bán kính $0{,}6$ m. Bể chứa được nhiều nhất bao nhiêu lít nước (làm tròn đến lít)?`,
      errors: [
        {
          slug: 'quen-chia-doi',
          label: 'Quên chia đôi với nửa hình cầu',
          wrongExample: r`$V = \frac{4}{3}\pi \cdot 0{,}6^3 \approx 0{,}905 \text{ m}^3$`,
          tip: r`Nửa hình cầu: $V = \frac{2}{3}\pi \cdot 0{,}6^3 \approx 0{,}452 \text{ m}^3 \approx 452$ lít.`,
        },
        {
          slug: 'lap-phuong-thap-phan-sai',
          label: 'Tính lập phương của số thập phân bằng cách nhân với 3',
          wrongExample: r`$0{,}6^3 = 1{,}8$`,
          tip: r`Lập phương là nhân ba lần: $0{,}6 \cdot 0{,}6 \cdot 0{,}6 = 0{,}216$.`,
        },
      ],
    },
  ],
}
