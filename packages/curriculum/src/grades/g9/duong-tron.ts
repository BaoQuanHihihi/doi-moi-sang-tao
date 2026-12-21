import type { TopicDef } from '../../types'

const r = String.raw

/** Tận dụng chủ đề “l9-duongtron” của bản thử. */
export const duongTron: TopicDef = {
  slug: 'duong-tron',
  title: 'Vị trí tương đối của đường thẳng và đường tròn, tiếp tuyến, hai đường tròn',
  skills: [
    {
      slug: 'vi-tri-duong-thang',
      title: 'Xác định vị trí tương đối của đường thẳng và đường tròn',
      description: r`So sánh khoảng cách $d$ từ tâm đến đường thẳng với bán kính $R$: $d < R$ cắt nhau (hai điểm chung), $d = R$ tiếp xúc, $d > R$ không giao nhau.`,
      examplePattern: r`Cho đường tròn $(O; 6 \text{ cm})$ và đường thẳng $a$ cách $O$ một khoảng $4$ cm. Xác định vị trí tương đối và số điểm chung.`,
      errors: [
        {
          slug: 'so-sanh-sai-d-r',
          label: 'So sánh sai khoảng cách d với bán kính R',
          wrongExample: r`$d = 4 < R = 6$ nên đường thẳng không cắt đường tròn`,
          tip: r`$d > R$: không giao; $d = R$: tiếp xúc; $d < R$: cắt tại hai điểm. Ở đây đường thẳng cắt đường tròn tại hai điểm.`,
        },
        {
          slug: 'd-la-doan-bat-ki',
          label: 'Lấy đoạn nối tâm với một điểm bất kì làm khoảng cách',
          wrongExample: r`Lấy $d = OA$ với $A$ là một điểm bất kì trên đường thẳng $a$`,
          tip: r`Khoảng cách là đoạn vuông góc $OH$ ($H$ là chân đường vuông góc kẻ từ $O$ xuống $a$).`,
        },
      ],
    },
    {
      slug: 'tinh-chat-tiep-tuyen',
      title: 'Tính độ dài nhờ tính chất tiếp tuyến vuông góc với bán kính',
      description: r`Tiếp tuyến vuông góc với bán kính tại tiếp điểm; dùng định lí Pythagore trong tam giác vuông tạo bởi tâm, tiếp điểm và một điểm trên tiếp tuyến.`,
      examplePattern: r`$AB$ là tiếp tuyến của $(O)$ tại $A$, $OA = 5$ cm, $OB = 13$ cm. Tính $AB$.`,
      errors: [
        {
          slug: 'quen-vuong-goc',
          label: 'Quên tính chất tiếp tuyến vuông góc với bán kính tại tiếp điểm',
          wrongExample: r`Tam giác $OAB$ chưa biết là tam giác vuông nên không tính được $AB$`,
          tip: r`Tiếp tuyến vuông góc với bán kính tại tiếp điểm: $OA \perp AB$, nên $AB^2 = 13^2 - 5^2 = 144$, $AB = 12$ cm.`,
        },
        {
          slug: 'nham-canh-huyen',
          label: 'Nhầm cạnh huyền khi dùng định lí Pythagore',
          wrongExample: r`$AB^2 = OA^2 + OB^2 = 5^2 + 13^2$`,
          tip: r`Góc vuông ở tiếp điểm $A$ nên cạnh huyền là $OB$: $AB^2 = OB^2 - OA^2$.`,
        },
      ],
    },
    {
      slug: 'chung-minh-tiep-tuyen',
      title: 'Chứng minh một đường thẳng là tiếp tuyến của đường tròn',
      description: r`Chứng minh đường thẳng đi qua một điểm của đường tròn và vuông góc với bán kính tại điểm đó, hoặc khoảng cách từ tâm đến đường thẳng bằng bán kính.`,
      examplePattern: r`Cho điểm $A$ nằm trên $(O)$, đường thẳng $d$ đi qua $A$ và vuông góc với $OA$. Chứng minh $d$ là tiếp tuyến của $(O)$.`,
      errors: [
        {
          slug: 'thieu-dieu-kien-qua-diem',
          label: 'Thiếu điều kiện đường thẳng đi qua một điểm của đường tròn',
          wrongExample: r`$d \perp OA$ nên $d$ là tiếp tuyến của $(O)$`,
          tip: r`Cần đủ hai ý: $d$ đi qua $A \in (O)$ và $d \perp OA$ tại $A$.`,
        },
        {
          slug: 'ket-luan-tu-hinh-ve',
          label: 'Kết luận tiếp tuyến vì nhìn hình thấy chạm đường tròn',
          wrongExample: r`Nhìn hình thấy $d$ chỉ chạm $(O)$ tại $A$ nên $d$ là tiếp tuyến`,
          tip: r`Phải chứng minh bằng dấu hiệu: chỉ ra $OA \perp d$ tại $A$ hoặc khoảng cách từ $O$ đến $d$ bằng $R$.`,
        },
      ],
    },
    {
      slug: 'hai-tiep-tuyen-cat-nhau',
      title: 'Dùng tính chất hai tiếp tuyến cắt nhau',
      description: r`Hai tiếp tuyến $MA$, $MB$ cắt nhau tại $M$ thì $MA = MB$, $MO$ là tia phân giác của $\widehat{AMB}$ và $OM$ là tia phân giác của $\widehat{AOB}$.`,
      examplePattern: r`Từ $M$ nằm ngoài $(O)$ kẻ hai tiếp tuyến $MA$, $MB$ ($A$, $B$ là tiếp điểm), $MA = 8$ cm, $\widehat{AMB} = 60^\circ$. Tính $MB$ và $\widehat{AMO}$.`,
      errors: [
        {
          slug: 'quen-ma-bang-mb',
          label: 'Quên tính chất hai đoạn tiếp tuyến bằng nhau',
          wrongExample: r`Không tính được $MB$ vì đề chỉ cho $MA = 8$ cm`,
          tip: r`Hai tiếp tuyến cắt nhau tại $M$ thì $MA = MB$, nên $MB = 8$ cm.`,
        },
        {
          slug: 'quen-tia-phan-giac',
          label: 'Quên MO là tia phân giác của góc tạo bởi hai tiếp tuyến',
          wrongExample: r`$\widehat{AMO} = \widehat{AMB} = 60^\circ$`,
          tip: r`$MO$ là tia phân giác của $\widehat{AMB}$ nên $\widehat{AMO} = 30^\circ$.`,
        },
      ],
    },
    {
      slug: 'vi-tri-hai-duong-tron',
      title: 'Xác định vị trí tương đối của hai đường tròn',
      description: r`So sánh đoạn nối tâm $OO'$ với $R + r$ và $R - r$ ($R \geq r$) để xác định hai đường tròn cắt nhau, tiếp xúc trong, tiếp xúc ngoài, ở ngoài nhau hoặc đựng nhau.`,
      examplePattern: r`Cho $(O; 5 \text{ cm})$ và $(O'; 3 \text{ cm})$ với $OO' = 7$ cm. Xác định vị trí tương đối của hai đường tròn.`,
      errors: [
        {
          slug: 'chi-so-voi-tong',
          label: 'Chỉ so đoạn nối tâm với tổng hai bán kính',
          wrongExample: r`$OO' = 7 < 5 + 3$ nên hai đường tròn đựng nhau`,
          tip: r`So cả với hiệu: $5 - 3 < 7 < 5 + 3$ nên hai đường tròn cắt nhau.`,
        },
        {
          slug: 'nham-tiep-xuc-trong-ngoai',
          label: 'Nhầm tiếp xúc trong với tiếp xúc ngoài',
          wrongExample: r`$OO' = 2 = 5 - 3$ nên hai đường tròn tiếp xúc ngoài`,
          tip: r`$OO' = R - r$ là tiếp xúc trong; $OO' = R + r$ mới là tiếp xúc ngoài.`,
        },
      ],
    },
    {
      slug: 'khoang-cach-va-ban-kinh',
      title: 'Tính bán kính hoặc khoảng cách từ tâm đến dây',
      description: r`Kẻ $OH$ vuông góc với dây $AB$; tam giác $OAB$ cân nên $H$ là trung điểm $AB$; dùng định lí Pythagore trong tam giác $OHA$.`,
      examplePattern: r`Đường thẳng $a$ cách tâm $O$ một khoảng $3$ cm và cắt $(O)$ tại $A$, $B$ với $AB = 8$ cm. Tính bán kính của đường tròn.`,
      errors: [
        {
          slug: 'quen-trung-diem',
          label: 'Dùng cả dây thay cho nửa dây',
          wrongExample: r`$R^2 = 3^2 + 8^2 = 73$`,
          tip: r`$H$ là trung điểm của $AB$ nên $AH = 4$ cm: $R^2 = 3^2 + 4^2 = 25$, $R = 5$ cm.`,
        },
        {
          slug: 'khong-ke-duong-phu',
          label: 'Không biết kẻ đường phụ để bắt đầu',
          wrongExample: r`Không tính được $R$ vì chưa có tam giác vuông nào chứa $OA$`,
          tip: r`Ôn lại tính chất, rồi kẻ $OH \perp AB$ để có tam giác vuông $OHA$ với cạnh huyền $OA = R$.`,
        },
      ],
    },
  ],
}
