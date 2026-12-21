import type { TopicDef } from '../../types'

const r = String.raw

/** Sách Kết nối tri thức lớp 9 không học hình nón cụt. */
export const hinhNon: TopicDef = {
  slug: 'hinh-non',
  title: 'Hình nón',
  skills: [
    {
      slug: 'duong-sinh',
      title: 'Tính đường sinh, chiều cao hoặc bán kính đáy của hình nón',
      description: r`Đường sinh $l$, chiều cao $h$ và bán kính đáy $r$ của hình nón liên hệ bởi $l^2 = r^2 + h^2$.`,
      examplePattern: r`Hình nón có bán kính đáy $6$ cm, chiều cao $8$ cm. Tính độ dài đường sinh.`,
      errors: [
        {
          slug: 'duong-sinh-bang-chieu-cao',
          label: 'Cho đường sinh của hình nón bằng chiều cao',
          wrongExample: r`Đường sinh $l = h = 8$ cm`,
          tip: r`Đường sinh nối đỉnh với một điểm trên đường tròn đáy, là cạnh huyền: $l^2 = 6^2 + 8^2 = 100$, $l = 10$ cm.`,
        },
        {
          slug: 'cong-khong-binh-phuong',
          label: 'Cộng độ dài mà không bình phương',
          wrongExample: r`$l = 6 + 8 = 14$ cm`,
          tip: r`$l = \sqrt{6^2 + 8^2} = 10$ cm.`,
        },
      ],
    },
    {
      slug: 'dien-tich',
      title: 'Tính diện tích xung quanh và diện tích toàn phần của hình nón',
      description: r`Dùng $S_{xq} = \pi r l$ và $S_{tp} = \pi r l + \pi r^2$.`,
      examplePattern: r`Hình nón có bán kính đáy $5$ cm, đường sinh $13$ cm. Tính diện tích xung quanh và diện tích toàn phần.`,
      errors: [
        {
          slug: 'dung-chieu-cao',
          label: 'Dùng chiều cao thay cho đường sinh',
          wrongExample: r`$S_{xq} = \pi r h = \pi \cdot 5 \cdot 12 = 60\pi \text{ cm}^2$`,
          tip: r`Diện tích xung quanh dùng đường sinh: $S_{xq} = \pi \cdot 5 \cdot 13 = 65\pi \text{ cm}^2$.`,
        },
        {
          slug: 'nhan-2-nhu-hinh-tru',
          label: 'Nhân 2 như công thức hình trụ',
          wrongExample: r`$S_{xq} = 2\pi r l = 130\pi \text{ cm}^2$`,
          tip: r`Hình nón có $S_{xq} = \pi r l = 65\pi \text{ cm}^2$; $2\pi r h$ là của hình trụ.`,
        },
      ],
    },
    {
      slug: 'the-tich',
      title: 'Tính thể tích hình nón',
      description: r`Dùng $V = \frac{1}{3}\pi r^2 h$ với $h$ là chiều cao (không phải đường sinh).`,
      examplePattern: r`Hình nón có bán kính đáy $3$ cm, chiều cao $4$ cm. Tính thể tích.`,
      errors: [
        {
          slug: 'quen-mot-phan-ba',
          label: 'Quên nhân một phần ba',
          wrongExample: r`$V = \pi \cdot 3^2 \cdot 4 = 36\pi \text{ cm}^3$`,
          tip: r`Thể tích hình nón bằng $\frac{1}{3}$ hình trụ cùng đáy, cùng chiều cao: $V = 12\pi \text{ cm}^3$.`,
        },
        {
          slug: 'dung-duong-sinh',
          label: 'Dùng đường sinh làm chiều cao',
          wrongExample: r`$V = \frac{1}{3}\pi \cdot 3^2 \cdot 5 = 15\pi \text{ cm}^3$ (với $5$ cm là đường sinh)`,
          tip: r`Thể tích dùng chiều cao $h = 4$ cm, vuông góc với đáy.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế về hình nón',
      description: r`Tính vật liệu làm nón, mái che, phễu và thể tích các vật có dạng hình nón; xác định đúng bán kính và các mặt cần tính.`,
      examplePattern: r`Một chiếc nón lá có đường kính vành nón $40$ cm, đường sinh $30$ cm. Tính diện tích lá cần để phủ mặt ngoài (làm tròn đến $\text{cm}^2$).`,
      errors: [
        {
          slug: 'dung-duong-kinh',
          label: 'Dùng đường kính vành nón làm bán kính',
          wrongExample: r`$S = \pi \cdot 40 \cdot 30 = 1\,200\pi \text{ cm}^2$`,
          tip: r`Bán kính là $20$ cm: $S_{xq} = \pi \cdot 20 \cdot 30 = 600\pi \approx 1\,885 \text{ cm}^2$.`,
        },
        {
          slug: 'cong-mat-day',
          label: 'Cộng diện tích đáy khi vật không có mặt đáy',
          wrongExample: r`$S = 600\pi + 400\pi = 1\,000\pi \text{ cm}^2$`,
          tip: r`Nón lá không có mặt đáy; chỉ tính diện tích xung quanh $600\pi \text{ cm}^2$.`,
        },
      ],
    },
  ],
}
