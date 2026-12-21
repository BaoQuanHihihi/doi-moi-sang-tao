import type { TopicDef } from '../../types'

const r = String.raw

export const hinhTru: TopicDef = {
  slug: 'hinh-tru',
  title: 'Hình trụ',
  skills: [
    {
      slug: 'yeu-to',
      title: 'Nhận biết các yếu tố của hình trụ',
      description: r`Xác định bán kính đáy, chiều cao, đường sinh của hình trụ (đường sinh bằng chiều cao).`,
      examplePattern: r`Một hình trụ có đường kính đáy $8$ cm, chiều cao $10$ cm. Bán kính đáy và độ dài đường sinh bằng bao nhiêu?`,
      errors: [
        {
          slug: 'nham-duong-kinh-ban-kinh',
          label: 'Nhầm đường kính với bán kính',
          wrongExample: r`Bán kính đáy $r = 8$ cm`,
          tip: r`Bán kính bằng nửa đường kính: $r = 4$ cm.`,
        },
        {
          slug: 'duong-sinh-khac-chieu-cao',
          label: 'Cho đường sinh của hình trụ khác chiều cao',
          wrongExample: r`Đường sinh của hình trụ dài hơn chiều cao $10$ cm`,
          tip: r`Đường sinh của hình trụ vuông góc với hai đáy nên bằng chiều cao: $10$ cm.`,
        },
      ],
    },
    {
      slug: 'dien-tich',
      title: 'Tính diện tích xung quanh và diện tích toàn phần của hình trụ',
      description: r`Dùng $S_{xq} = 2\pi r h$ và $S_{tp} = 2\pi r h + 2\pi r^2$.`,
      examplePattern: r`Hình trụ có bán kính đáy $3$ cm, chiều cao $5$ cm. Tính diện tích xung quanh và diện tích toàn phần.`,
      errors: [
        {
          slug: 'dung-cong-thuc-the-tich',
          label: 'Dùng công thức thể tích để tính diện tích xung quanh',
          wrongExample: r`$S_{xq} = \pi r^2 h = 45\pi \text{ cm}^2$`,
          tip: r`$\pi r^2 h$ là thể tích; $S_{xq} = 2\pi r h = 30\pi \text{ cm}^2$.`,
        },
        {
          slug: 'mot-mat-day',
          label: 'Chỉ cộng một mặt đáy khi tính diện tích toàn phần',
          wrongExample: r`$S_{tp} = 30\pi + 9\pi = 39\pi \text{ cm}^2$`,
          tip: r`Hình trụ có hai đáy: $S_{tp} = 30\pi + 2 \cdot 9\pi = 48\pi \text{ cm}^2$.`,
        },
      ],
    },
    {
      slug: 'the-tich',
      title: 'Tính thể tích hình trụ',
      description: r`Dùng $V = \pi r^2 h$ với $r$ là bán kính đáy, $h$ là chiều cao.`,
      examplePattern: r`Tính thể tích hình trụ có đường kính đáy $6$ cm, chiều cao $10$ cm.`,
      errors: [
        {
          slug: 'dung-duong-kinh',
          label: 'Dùng đường kính thay cho bán kính',
          wrongExample: r`$V = \pi \cdot 6^2 \cdot 10 = 360\pi \text{ cm}^3$`,
          tip: r`Bán kính là $3$ cm: $V = \pi \cdot 3^2 \cdot 10 = 90\pi \text{ cm}^3$.`,
        },
        {
          slug: 'quen-binh-phuong',
          label: 'Quên bình phương bán kính',
          wrongExample: r`$V = \pi \cdot 3 \cdot 10 = 30\pi \text{ cm}^3$`,
          tip: r`Diện tích đáy là $\pi r^2 = 9\pi$, nên $V = 9\pi \cdot 10 = 90\pi \text{ cm}^3$.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế về hình trụ',
      description: r`Tính lượng nước, vật liệu cho bồn, ống, lon có dạng hình trụ; đổi đơn vị thể tích ($1 \text{ m}^3 = 1\,000$ lít).`,
      examplePattern: r`Một bồn nước hình trụ có bán kính đáy $0{,}5$ m, chiều cao $1{,}2$ m. Bồn chứa được nhiều nhất bao nhiêu lít nước (làm tròn đến lít)?`,
      errors: [
        {
          slug: 'doi-don-vi-sai',
          label: 'Đổi mét khối sang lít sai',
          wrongExample: r`$0{,}942 \text{ m}^3 = 9{,}42$ lít`,
          tip: r`$1 \text{ m}^3 = 1\,000$ lít nên $0{,}942 \text{ m}^3 \approx 942$ lít.`,
        },
        {
          slug: 'tinh-dien-tich-thay-the-tich',
          label: 'Tính diện tích xung quanh khi đề hỏi lượng chứa',
          wrongExample: r`Lượng nước bồn chứa là $2\pi \cdot 0{,}5 \cdot 1{,}2 \approx 3{,}77$`,
          tip: r`Lượng nước là thể tích: $V = \pi \cdot 0{,}5^2 \cdot 1{,}2 = 0{,}3\pi \approx 0{,}942 \text{ m}^3$.`,
        },
      ],
    },
  ],
}
