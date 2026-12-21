import type { TopicDef } from '../../types'

const r = String.raw

export const tamGiacCan: TopicDef = {
  slug: 'tam-giac-can',
  title: 'Tam giác cân, tam giác đều và đường trung trực của đoạn thẳng',
  skills: [
    {
      slug: 'nhan-biet-tam-giac-can',
      title: 'Nhận biết tam giác cân và các yếu tố của nó',
      description: r`Nhận biết tam giác cân qua hai cạnh bằng nhau hoặc hai góc bằng nhau; xác định cạnh bên, cạnh đáy, góc ở đỉnh, góc ở đáy.`,
      examplePattern: r`Tam giác $ABC$ có $\widehat{B} = \widehat{C} = 50^\circ$. Tam giác $ABC$ là tam giác gì? Hai cạnh nào bằng nhau?`,
      errors: [
        {
          slug: 'nham-cap-canh-bang-nhau',
          label: 'Từ hai góc bằng nhau suy ra sai cặp cạnh bằng nhau',
          wrongExample: r`$\widehat{B} = \widehat{C}$ nên $AB = BC$`,
          tip: r`Cạnh đối diện góc $B$ là $AC$, đối diện góc $C$ là $AB$; nên $AB = AC$, tam giác cân tại $A$.`,
        },
        {
          slug: 'nham-goc-dinh-goc-day',
          label: 'Nhầm góc ở đỉnh với góc ở đáy',
          wrongExample: r`$\triangle ABC$ cân tại $A$ có hai góc ở đáy là $\widehat{A}$ và $\widehat{B}$`,
          tip: r`Cân tại $A$ thì $A$ là đỉnh; hai góc ở đáy là $\widehat{B}$ và $\widehat{C}$.`,
        },
      ],
    },
    {
      slug: 'tinh-goc-tam-giac-can',
      title: 'Tính góc của tam giác cân',
      description: r`Biết góc ở đỉnh, tính góc ở đáy bằng $\frac{180^\circ - \widehat{A}}{2}$; biết góc ở đáy, tính góc ở đỉnh bằng $180^\circ - 2\widehat{B}$.`,
      examplePattern: r`Tam giác $ABC$ cân tại $A$ có $\widehat{A} = 40^\circ$. Tính $\widehat{B}$ và $\widehat{C}$.`,
      errors: [
        {
          slug: 'quen-chia-doi',
          label: 'Quên chia đôi khi tính góc ở đáy',
          wrongExample: r`$\widehat{B} = 180^\circ - 40^\circ = 140^\circ$`,
          tip: r`$140^\circ$ là tổng hai góc ở đáy; mỗi góc bằng $140^\circ : 2 = 70^\circ$.`,
        },
        {
          slug: 'goc-dinh-bang-goc-day',
          label: 'Cho góc ở đỉnh bằng góc ở đáy',
          wrongExample: r`$\widehat{A} = 40^\circ$ nên $\widehat{B} = \widehat{C} = 40^\circ$`,
          tip: r`Chỉ hai góc ở đáy bằng nhau; kiểm tra tổng: $40^\circ \cdot 3 = 120^\circ \neq 180^\circ$.`,
        },
      ],
    },
    {
      slug: 'tam-giac-deu',
      title: 'Nhận biết và dùng tính chất tam giác đều',
      description: r`Tam giác đều có ba cạnh bằng nhau, ba góc bằng $60^\circ$; tam giác cân có một góc bằng $60^\circ$ là tam giác đều.`,
      examplePattern: r`Tam giác $ABC$ cân tại $A$ có $\widehat{B} = 60^\circ$. Chứng minh $\triangle ABC$ là tam giác đều.`,
      errors: [
        {
          slug: 'can-la-deu',
          label: 'Cho rằng tam giác cân nào cũng là tam giác đều',
          wrongExample: r`$\triangle ABC$ cân tại $A$ nên $AB = BC = CA$`,
          tip: r`Tam giác cân chỉ có hai cạnh bên bằng nhau; cần thêm một góc $60^\circ$ mới là tam giác đều.`,
        },
        {
          slug: 'sai-so-do-goc-deu',
          label: 'Nhầm số đo góc của tam giác đều',
          wrongExample: r`Mỗi góc của tam giác đều bằng $90^\circ$`,
          tip: r`Ba góc bằng nhau và tổng là $180^\circ$ nên mỗi góc bằng $60^\circ$.`,
        },
      ],
    },
    {
      slug: 'duong-trung-truc',
      title: 'Dùng tính chất điểm thuộc đường trung trực của đoạn thẳng',
      description: r`Điểm nằm trên đường trung trực của đoạn thẳng thì cách đều hai đầu mút; điểm cách đều hai đầu mút thì nằm trên đường trung trực.`,
      examplePattern: r`$M$ nằm trên đường trung trực của $AB$, $MA = 5$ cm. Tính $MB$. Điểm $N$ có $NA = NB$ thì có nằm trên đường trung trực của $AB$ không?`,
      errors: [
        {
          slug: 'vuong-goc-la-trung-truc',
          label: 'Cho rằng đường vuông góc với đoạn thẳng là đường trung trực',
          wrongExample: r`$d \perp AB$ nên $d$ là đường trung trực của $AB$`,
          tip: r`Đường trung trực phải vuông góc với $AB$ tại trung điểm của $AB$; thiếu điều kiện trung điểm.`,
        },
        {
          slug: 'khong-dung-chieu-dao',
          label: 'Không dùng chiều đảo để kết luận điểm thuộc đường trung trực',
          wrongExample: r`$NA = NB$ nhưng chưa kết luận được $N$ thuộc đường trung trực của $AB$`,
          tip: r`Điểm cách đều hai đầu mút thì nằm trên đường trung trực; hai điểm như vậy xác định luôn đường trung trực.`,
        },
      ],
    },
    {
      slug: 'chung-minh-tam-giac-can',
      title: 'Chứng minh một tam giác là tam giác cân',
      description: r`Chứng minh tam giác cân bằng cách chỉ ra hai cạnh bằng nhau hoặc hai góc bằng nhau, thường thông qua hai tam giác bằng nhau.`,
      examplePattern: r`Tam giác $ABC$ có đường cao $AH$ ($H \in BC$) và $HB = HC$. Chứng minh $\triangle ABC$ cân.`,
      errors: [
        {
          slug: 'ket-luan-tu-hinh-ve',
          label: 'Kết luận tam giác cân vì nhìn hình thấy cân',
          wrongExample: r`Nhìn hình thấy $AB = AC$ nên $\triangle ABC$ cân`,
          tip: r`Chứng minh $AB = AC$ qua $\triangle ABH = \triangle ACH$ (c.g.c) rồi mới kết luận.`,
        },
        {
          slug: 'canh-cua-tam-giac-khac',
          label: 'Dùng hai đoạn bằng nhau không phải cạnh của tam giác cần chứng minh',
          wrongExample: r`$HB = HC$ nên $\triangle ABC$ cân tại $A$`,
          tip: r`$HB$, $HC$ không phải hai cạnh bên của $\triangle ABC$; cần chứng minh $AB = AC$.`,
        },
      ],
    },
  ],
}
