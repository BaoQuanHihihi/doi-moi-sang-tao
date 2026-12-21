import type { TopicDef } from '../../types'

const r = String.raw

export const hinhChopDeu: TopicDef = {
  slug: 'hinh-chop-deu',
  title: 'Hình chóp tam giác đều, hình chóp tứ giác đều',
  skills: [
    {
      slug: 'yeu-to-hinh-chop',
      title: 'Nhận biết các yếu tố của hình chóp đều',
      description: r`Chỉ ra đỉnh, mặt đáy (tam giác đều hoặc hình vuông), mặt bên (tam giác cân), cạnh bên, trung đoạn và chiều cao của hình chóp đều.`,
      examplePattern: r`Hình chóp tứ giác đều $S.ABCD$ có bao nhiêu mặt bên, cạnh bên? Mặt bên là hình gì? Chỉ ra một trung đoạn.`,
      errors: [
        {
          slug: 'trung-doan-la-canh-ben',
          label: 'Nhầm trung đoạn với cạnh bên',
          wrongExample: r`Trung đoạn của hình chóp $S.ABCD$ là $SA$`,
          tip: r`Trung đoạn là đường cao của mặt bên kẻ từ đỉnh $S$, ví dụ $SM$ với $M$ là trung điểm của $BC$.`,
        },
        {
          slug: 'trung-doan-la-chieu-cao',
          label: 'Nhầm trung đoạn với chiều cao của hình chóp',
          wrongExample: r`Trung đoạn $SM$ cũng là chiều cao $SO$ của hình chóp`,
          tip: r`Chiều cao $SO$ vuông góc với mặt đáy tại tâm $O$; trung đoạn $SM$ nằm trong mặt bên và dài hơn $SO$.`,
        },
      ],
    },
    {
      slug: 'dien-tich-xung-quanh',
      title: 'Tính diện tích xung quanh của hình chóp đều',
      description: r`Dùng $S_{xq} = p \cdot d$ với $p$ là nửa chu vi đáy, $d$ là trung đoạn (tổng diện tích các mặt bên).`,
      examplePattern: r`Hình chóp tứ giác đều có cạnh đáy $6$ cm, trung đoạn $5$ cm. Tính diện tích xung quanh.`,
      errors: [
        {
          slug: 'dung-chu-vi',
          label: 'Dùng cả chu vi đáy thay cho nửa chu vi',
          wrongExample: r`$S_{xq} = 24 \cdot 5 = 120 \text{ cm}^2$`,
          tip: r`Dùng nửa chu vi: $12 \cdot 5 = 60 \text{ cm}^2$; kiểm tra: mỗi mặt bên $\frac{1}{2} \cdot 6 \cdot 5 = 15$, có $4$ mặt.`,
        },
        {
          slug: 'dung-canh-ben',
          label: 'Dùng cạnh bên thay cho trung đoạn',
          wrongExample: r`Cạnh bên dài $7$ cm nên $S_{xq} = 12 \cdot 7 = 84 \text{ cm}^2$`,
          tip: r`Diện tích mặt bên dùng đường cao của mặt bên (trung đoạn), không dùng cạnh bên.`,
        },
      ],
    },
    {
      slug: 'the-tich',
      title: 'Tính thể tích của hình chóp đều',
      description: r`Dùng $V = \frac{1}{3} S \cdot h$ với $S$ là diện tích đáy, $h$ là chiều cao của hình chóp.`,
      examplePattern: r`Hình chóp tứ giác đều có cạnh đáy $6$ cm, chiều cao $4$ cm. Tính thể tích.`,
      errors: [
        {
          slug: 'quen-mot-phan-ba',
          label: 'Quên nhân một phần ba',
          wrongExample: r`$V = 36 \cdot 4 = 144 \text{ cm}^3$`,
          tip: r`Thể tích hình chóp bằng $\frac{1}{3}$ thể tích lăng trụ cùng đáy, cùng chiều cao: $V = \frac{1}{3} \cdot 36 \cdot 4 = 48 \text{ cm}^3$.`,
        },
        {
          slug: 'dung-trung-doan-lam-chieu-cao',
          label: 'Dùng trung đoạn làm chiều cao',
          wrongExample: r`$V = \frac{1}{3} \cdot 36 \cdot 5$ (với $5$ cm là trung đoạn)`,
          tip: r`Thể tích dùng chiều cao $SO$ vuông góc với đáy, không dùng trung đoạn.`,
        },
      ],
    },
    {
      slug: 'tinh-trung-doan',
      title: 'Tính trung đoạn hoặc chiều cao của hình chóp tứ giác đều',
      description: r`Trong tam giác vuông $SOM$ ($O$ là tâm đáy, $M$ là trung điểm cạnh đáy, $OM$ bằng nửa cạnh đáy), dùng định lí Pythagore.`,
      examplePattern: r`Hình chóp tứ giác đều có cạnh đáy $6$ cm, chiều cao $4$ cm. Tính trung đoạn.`,
      errors: [
        {
          slug: 'lay-ca-canh-day',
          label: 'Lấy cả cạnh đáy thay cho nửa cạnh đáy',
          wrongExample: r`$SM^2 = SO^2 + 6^2 = 52$`,
          tip: r`$OM$ bằng nửa cạnh đáy, tức $3$ cm: $SM^2 = 4^2 + 3^2 = 25$, nên $SM = 5$ cm.`,
        },
        {
          slug: 'cong-khong-binh-phuong',
          label: 'Cộng độ dài mà không bình phương',
          wrongExample: r`$SM = 4 + 3 = 7$ cm`,
          tip: r`Tam giác $SOM$ vuông tại $O$: $SM = \sqrt{4^2 + 3^2} = 5$ cm.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế về hình chóp đều',
      description: r`Tính vật liệu làm lều, mái, hộp quà và thể tích các vật có dạng hình chóp đều; xác định đúng những mặt cần tính.`,
      examplePattern: r`Một chiếc lều dạng hình chóp tứ giác đều có cạnh đáy $2$ m, trung đoạn $2{,}5$ m. Cần bao nhiêu mét vuông vải để phủ bốn mặt bên?`,
      errors: [
        {
          slug: 'tinh-ca-mat-day',
          label: 'Tính cả mặt đáy khi chỉ cần các mặt bên',
          wrongExample: r`Diện tích vải là $10 + 2 \cdot 2 = 14 \text{ m}^2$ (cộng cả mặt đáy)`,
          tip: r`Lều không phủ vải ở đáy; chỉ tính bốn mặt bên: $S_{xq} = 4 \cdot 2{,}5 = 10 \text{ m}^2$.`,
        },
        {
          slug: 'chi-tinh-mot-mat',
          label: 'Chỉ tính diện tích một mặt bên',
          wrongExample: r`Diện tích vải là $\frac{1}{2} \cdot 2 \cdot 2{,}5 = 2{,}5 \text{ m}^2$`,
          tip: r`Đó mới là một mặt; hình chóp tứ giác đều có $4$ mặt bên: $4 \cdot 2{,}5 = 10 \text{ m}^2$.`,
        },
      ],
    },
  ],
}
