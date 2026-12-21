import type { TopicDef } from '../../types'

const r = String.raw

export const goc: TopicDef = {
  slug: 'goc',
  title: 'Góc ở vị trí đặc biệt và tia phân giác',
  skills: [
    {
      slug: 'hai-goc-ke-bu',
      title: 'Tính góc dựa vào hai góc kề bù',
      description: r`Nhận biết hai góc kề bù (có chung một cạnh, hai cạnh còn lại là hai tia đối nhau) và dùng tổng $180^\circ$ để tính góc.`,
      examplePattern: r`Hai góc $\widehat{xOy}$ và $\widehat{yOz}$ kề bù, $\widehat{xOy} = 65^\circ$. Tính $\widehat{yOz}$.`,
      errors: [
        {
          slug: 'ke-bu-tong-90',
          label: 'Lấy tổng hai góc kề bù bằng 90°',
          wrongExample: r`$\widehat{yOz} = 90^\circ - 65^\circ = 25^\circ$`,
          tip: r`Hai góc kề bù ghép thành góc bẹt nên tổng là $180^\circ$: $\widehat{yOz} = 115^\circ$.`,
        },
        {
          slug: 'chung-canh-la-ke-bu',
          label: 'Cho rằng hai góc có chung cạnh là kề bù',
          wrongExample: r`$\widehat{xOy} = 40^\circ$ và $\widehat{yOz} = 60^\circ$ có chung cạnh $Oy$ nên kề bù`,
          tip: r`Kề bù cần thêm điều kiện $Ox$ và $Oz$ là hai tia đối nhau; khi đó tổng hai góc phải bằng $180^\circ$.`,
        },
      ],
    },
    {
      slug: 'hai-goc-doi-dinh',
      title: 'Nhận biết và dùng tính chất hai góc đối đỉnh',
      description: r`Nhận biết cặp góc đối đỉnh (mỗi cạnh của góc này là tia đối của một cạnh góc kia) và dùng tính chất hai góc đối đỉnh thì bằng nhau.`,
      examplePattern: r`Hai đường thẳng $xx'$ và $yy'$ cắt nhau tại $O$, $\widehat{xOy} = 50^\circ$. Tính $\widehat{x'Oy'}$ và $\widehat{xOy'}$.`,
      errors: [
        {
          slug: 'nham-cap-ke-la-doi-dinh',
          label: 'Chọn nhầm cặp góc kề nhau là đối đỉnh',
          wrongExample: r`$\widehat{xOy}$ và $\widehat{xOy'}$ đối đỉnh nên $\widehat{xOy'} = 50^\circ$`,
          tip: r`Hai góc đối đỉnh không có cạnh chung; $\widehat{xOy'}$ kề bù với $\widehat{xOy}$ nên bằng $130^\circ$.`,
        },
        {
          slug: 'bang-nhau-la-doi-dinh',
          label: 'Cho rằng hai góc bằng nhau thì đối đỉnh',
          wrongExample: r`$\widehat{A} = \widehat{B} = 50^\circ$ nên $\widehat{A}$ và $\widehat{B}$ đối đỉnh`,
          tip: r`Đối đỉnh thì bằng nhau, nhưng bằng nhau chưa chắc đối đỉnh; phải xét vị trí các cạnh.`,
        },
      ],
    },
    {
      slug: 'tia-phan-giac',
      title: 'Tính góc khi biết tia phân giác',
      description: r`Dùng tính chất: $Ot$ là tia phân giác của $\widehat{xOy}$ thì $\widehat{xOt} = \widehat{tOy} = \frac{1}{2}\widehat{xOy}$.`,
      examplePattern: r`$Ot$ là tia phân giác của $\widehat{xOy} = 110^\circ$. Tính $\widehat{xOt}$.`,
      errors: [
        {
          slug: 'nhan-doi-thay-chia-doi',
          label: 'Nhân đôi thay vì chia đôi',
          wrongExample: r`$\widehat{xOt} = 2 \cdot 110^\circ = 220^\circ$`,
          tip: r`Tia phân giác chia góc thành hai góc bằng nhau: $\widehat{xOt} = 110^\circ : 2 = 55^\circ$.`,
        },
        {
          slug: 'nam-giua-la-phan-giac',
          label: 'Cho rằng tia nằm giữa hai cạnh là tia phân giác',
          wrongExample: r`$Ot$ nằm giữa $Ox$ và $Oy$ nên $Ot$ là tia phân giác của $\widehat{xOy}$`,
          tip: r`Tia phân giác còn phải tạo hai góc bằng nhau: kiểm tra $\widehat{xOt} = \widehat{tOy}$.`,
        },
      ],
    },
    {
      slug: 'ket-hop-tinh-goc',
      title: 'Tính góc bằng cách kết hợp kề bù, đối đỉnh và tia phân giác',
      description: r`Tính số đo các góc tạo bởi hai đường thẳng cắt nhau hoặc nhiều tia chung gốc, nêu rõ lí do của từng bước.`,
      examplePattern: r`Hai đường thẳng cắt nhau tại $O$ tạo thành bốn góc, trong đó một góc bằng $3$ lần góc kề với nó. Tính số đo bốn góc.`,
      errors: [
        {
          slug: 'khong-neu-li-do',
          label: 'Tính đúng số đo nhưng không nêu lí do',
          wrongExample: r`$\widehat{O_1} = 45^\circ$, $\widehat{O_3} = 45^\circ$, $\widehat{O_2} = 135^\circ$`,
          tip: r`Mỗi bước kèm lí do trong ngoặc: $\widehat{O_3} = \widehat{O_1}$ (đối đỉnh), $\widehat{O_2} = 180^\circ - \widehat{O_1}$ (kề bù).`,
        },
        {
          slug: 'lap-sai-quan-he-goc',
          label: 'Lập sai quan hệ tổng giữa hai góc kề nhau',
          wrongExample: r`$\widehat{O_2} = 3\widehat{O_1}$ và $\widehat{O_1} + \widehat{O_2} = 90^\circ$ nên $\widehat{O_1} = 22{,}5^\circ$`,
          tip: r`Hai góc kề nhau tạo bởi hai đường thẳng cắt nhau là kề bù, tổng $180^\circ$: $4\widehat{O_1} = 180^\circ$, $\widehat{O_1} = 45^\circ$.`,
        },
      ],
    },
  ],
}
