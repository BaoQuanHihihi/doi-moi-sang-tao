import type { TopicDef } from '../../types'

const r = String.raw

/** Chưa dùng định lí Pythagore (học ở lớp 8). */
export const quanHeTamGiac: TopicDef = {
  slug: 'quan-he-tam-giac',
  title: 'Quan hệ giữa các yếu tố trong tam giác và các đường đồng quy',
  skills: [
    {
      slug: 'goc-canh-doi-dien',
      title: 'So sánh góc và cạnh đối diện trong tam giác',
      description: r`Trong một tam giác, góc đối diện với cạnh lớn hơn là góc lớn hơn và ngược lại; dùng để so sánh các góc hoặc các cạnh.`,
      examplePattern: r`Tam giác $ABC$ có $AB = 5$ cm, $BC = 7$ cm, $CA = 6$ cm. Sắp xếp các góc của tam giác theo thứ tự tăng dần.`,
      errors: [
        {
          slug: 'goc-ke-thay-goc-doi',
          label: 'Ghép cạnh với góc kề thay vì góc đối diện',
          wrongExample: r`$BC$ lớn nhất nên $\widehat{B}$ lớn nhất`,
          tip: r`Góc đối diện cạnh $BC$ là góc không nằm trên $BC$, tức $\widehat{A}$; vậy $\widehat{C} < \widehat{B} < \widehat{A}$.`,
        },
        {
          slug: 'dao-chieu-quan-he',
          label: 'Đảo chiều quan hệ giữa góc và cạnh',
          wrongExample: r`$AB < CA$ nên $\widehat{C} > \widehat{B}$`,
          tip: r`Cạnh nhỏ hơn đối diện góc nhỏ hơn: $AB < CA$ nên $\widehat{C} < \widehat{B}$.`,
        },
      ],
    },
    {
      slug: 'vuong-goc-va-xien',
      title: 'So sánh đường vuông góc và đường xiên',
      description: r`Từ một điểm nằm ngoài một đường thẳng, đường vuông góc ngắn hơn mọi đường xiên; trong tam giác vuông, cạnh huyền là cạnh lớn nhất.`,
      examplePattern: r`Điểm $A$ nằm ngoài đường thẳng $d$, $AH \perp d$ tại $H$, $B$ thuộc $d$ và $B \neq H$. So sánh $AH$ và $AB$.`,
      errors: [
        {
          slug: 'vuong-goc-dai-hon',
          label: 'Cho rằng đường vuông góc dài hơn đường xiên',
          wrongExample: r`$AH \perp d$ nên $AH > AB$`,
          tip: r`Trong $\triangle AHB$ vuông tại $H$, $AB$ là cạnh huyền nên $AB > AH$: đường vuông góc là ngắn nhất.`,
        },
        {
          slug: 'canh-goc-vuong-lon-nhat',
          label: 'Cho một cạnh góc vuông là cạnh lớn nhất của tam giác vuông',
          wrongExample: r`$\triangle ABC$ vuông tại $A$ có $AB > BC$`,
          tip: r`Góc vuông là góc lớn nhất nên cạnh đối diện nó (cạnh huyền $BC$) lớn nhất.`,
        },
      ],
    },
    {
      slug: 'bat-dang-thuc-tam-giac',
      title: 'Dùng bất đẳng thức tam giác',
      description: r`Kiểm tra ba độ dài có là ba cạnh của một tam giác không; tìm cạnh thứ ba khi biết hai cạnh: hiệu hai cạnh $<$ cạnh thứ ba $<$ tổng hai cạnh.`,
      examplePattern: r`Bộ ba độ dài $3$ cm, $4$ cm, $8$ cm có là ba cạnh của một tam giác không? Tam giác có hai cạnh $2$ cm và $7$ cm, cạnh thứ ba là số nguyên lẻ (cm). Tìm cạnh thứ ba.`,
      errors: [
        {
          slug: 'kiem-tra-sai-cap',
          label: 'Chỉ kiểm tra một cặp không quyết định',
          wrongExample: r`$3 + 8 > 4$ nên $3$; $4$; $8$ là ba cạnh của một tam giác`,
          tip: r`So cạnh lớn nhất với tổng hai cạnh kia: $3 + 4 = 7 < 8$ nên không phải ba cạnh của tam giác.`,
        },
        {
          slug: 'quen-can-duoi',
          label: 'Quên điều kiện cạnh thứ ba lớn hơn hiệu hai cạnh',
          wrongExample: r`Cạnh thứ ba $x < 2 + 7 = 9$ và lẻ nên $x$ là $1$; $3$; $5$ hoặc $7$`,
          tip: r`Còn điều kiện $x > 7 - 2 = 5$: kết hợp $5 < x < 9$ và $x$ lẻ nên $x = 7$.`,
        },
        {
          slug: 'chap-nhan-dau-bang',
          label: 'Chấp nhận trường hợp tổng hai cạnh bằng cạnh thứ ba',
          wrongExample: r`$3$ cm, $5$ cm, $8$ cm là ba cạnh của tam giác vì $3 + 5 = 8$`,
          tip: r`Cần tổng lớn hơn hẳn; khi $3 + 5 = 8$ thì ba điểm thẳng hàng, không tạo thành tam giác.`,
        },
      ],
    },
    {
      slug: 'trong-tam',
      title: 'Tính độ dài đoạn thẳng nhờ tính chất trọng tâm',
      description: r`Ba đường trung tuyến đồng quy tại trọng tâm $G$ với $AG = \frac{2}{3}AM$, $GM = \frac{1}{3}AM$, $AG = 2GM$ ($AM$ là đường trung tuyến).`,
      examplePattern: r`Tam giác $ABC$ có đường trung tuyến $AM = 12$ cm, $G$ là trọng tâm. Tính $AG$ và $GM$.`,
      errors: [
        {
          slug: 'trong-tam-la-trung-diem',
          label: 'Cho rằng trọng tâm là trung điểm của đường trung tuyến',
          wrongExample: r`$AG = GM = \frac{12}{2} = 6$ cm`,
          tip: r`Trọng tâm chia trung tuyến theo tỉ lệ $2 : 1$ tính từ đỉnh: $AG = 8$ cm, $GM = 4$ cm.`,
        },
        {
          slug: 'dao-ti-le',
          label: 'Đảo tỉ lệ, cho đoạn từ đỉnh đến trọng tâm là đoạn ngắn',
          wrongExample: r`$AG = \frac{1}{3}AM = 4$ cm`,
          tip: r`Đoạn từ đỉnh đến trọng tâm là đoạn dài: $AG = \frac{2}{3}AM$; trên hình, $G$ gần trung điểm $M$ hơn.`,
        },
      ],
    },
    {
      slug: 'giao-diem-phan-giac',
      title: 'Dùng tính chất giao điểm ba đường phân giác',
      description: r`Ba đường phân giác của tam giác đồng quy tại một điểm cách đều ba cạnh; điểm nằm trên tia phân giác của một góc thì cách đều hai cạnh của góc đó.`,
      examplePattern: r`$I$ là giao điểm các đường phân giác của tam giác $ABC$, khoảng cách từ $I$ đến $BC$ là $3$ cm. Tính khoảng cách từ $I$ đến $AB$ và $AC$.`,
      errors: [
        {
          slug: 'cach-deu-ba-dinh',
          label: 'Cho rằng giao điểm ba đường phân giác cách đều ba đỉnh',
          wrongExample: r`$I$ là giao điểm ba đường phân giác nên $IA = IB = IC$`,
          tip: r`Giao điểm ba đường phân giác cách đều ba cạnh; điểm cách đều ba đỉnh là giao điểm ba đường trung trực.`,
        },
        {
          slug: 'khoang-cach-khong-vuong-goc',
          label: 'Lấy đoạn không vuông góc làm khoảng cách đến cạnh',
          wrongExample: r`Khoảng cách từ $I$ đến $BC$ là $IB$`,
          tip: r`Khoảng cách từ điểm đến đường thẳng là đoạn vuông góc: kẻ $ID \perp BC$, khoảng cách là $ID$.`,
        },
      ],
    },
    {
      slug: 'giao-diem-trung-truc',
      title: 'Dùng tính chất giao điểm ba đường trung trực',
      description: r`Ba đường trung trực của tam giác đồng quy tại một điểm cách đều ba đỉnh; dùng để tính độ dài hoặc chứng minh các đoạn bằng nhau.`,
      examplePattern: r`$O$ là giao điểm các đường trung trực của $AB$ và $AC$ trong tam giác $ABC$, $OA = 5$ cm. Tính $OB$, $OC$ và giải thích vì sao $O$ thuộc đường trung trực của $BC$.`,
      errors: [
        {
          slug: 'cach-deu-ba-canh',
          label: 'Cho rằng giao điểm ba đường trung trực cách đều ba cạnh',
          wrongExample: r`$O$ là giao điểm ba đường trung trực nên $O$ cách đều $AB$, $BC$, $CA$`,
          tip: r`Giao điểm ba đường trung trực cách đều ba đỉnh: $OA = OB = OC$; cách đều ba cạnh là giao điểm ba đường phân giác.`,
        },
        {
          slug: 'trung-truc-qua-dinh',
          label: 'Cho đường trung trực của một cạnh đi qua đỉnh đối diện',
          wrongExample: r`Đường trung trực của $BC$ là đường thẳng $AM$ ($M$ là trung điểm $BC$)`,
          tip: r`Đường trung trực của $BC$ vuông góc với $BC$ tại $M$, thường không qua $A$; còn $AM$ là đường trung tuyến.`,
        },
      ],
    },
    {
      slug: 'truc-tam',
      title: 'Xác định trực tâm và dùng tính chất ba đường cao',
      description: r`Ba đường cao của tam giác đồng quy tại trực tâm $H$; từ hai đường cao suy ra đường thẳng qua đỉnh còn lại và $H$ vuông góc với cạnh đối diện.`,
      examplePattern: r`Tam giác $ABC$ có hai đường cao $BD$ và $CE$ cắt nhau tại $H$. Chứng minh $AH \perp BC$.`,
      errors: [
        {
          slug: 'nham-duong-cao-trung-tuyen',
          label: 'Nhầm đường cao với đường trung tuyến',
          wrongExample: r`Đường cao $AD$ đi qua trung điểm $D$ của $BC$`,
          tip: r`Đường cao kẻ từ $A$ vuông góc với $BC$; chỉ khi tam giác cân tại $A$ nó mới đi qua trung điểm của $BC$.`,
        },
        {
          slug: 'truc-tam-luon-trong',
          label: 'Cho rằng trực tâm luôn nằm trong tam giác',
          wrongExample: r`Tam giác $ABC$ có $\widehat{A} = 120^\circ$ nên trực tâm nằm trong tam giác`,
          tip: r`Tam giác tù có trực tâm nằm ngoài tam giác; tam giác vuông có trực tâm trùng đỉnh góc vuông.`,
        },
      ],
    },
  ],
}
