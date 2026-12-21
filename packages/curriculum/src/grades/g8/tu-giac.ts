import type { TopicDef } from '../../types'

const r = String.raw

/** Chương tứ giác học trước định lí Pythagore nên chưa tính độ dài qua Pythagore. */
export const tuGiac: TopicDef = {
  slug: 'tu-giac',
  title: 'Tứ giác và các tứ giác đặc biệt',
  skills: [
    {
      slug: 'tong-goc-tu-giac',
      title: 'Tính góc dựa vào tổng các góc của tứ giác',
      description: r`Dùng tổng bốn góc của tứ giác bằng $360^\circ$ để tính góc chưa biết.`,
      examplePattern: r`Tứ giác $ABCD$ có $\widehat{A} = 80^\circ$, $\widehat{B} = 110^\circ$, $\widehat{C} = 95^\circ$. Tính $\widehat{D}$.`,
      errors: [
        {
          slug: 'tong-180',
          label: 'Dùng tổng 180° như tam giác',
          wrongExample: r`$\widehat{A} + \widehat{B} + \widehat{C} + \widehat{D} = 180^\circ$`,
          tip: r`Kẻ một đường chéo chia tứ giác thành hai tam giác: tổng các góc là $2 \cdot 180^\circ = 360^\circ$.`,
        },
        {
          slug: 'bo-sot-goc',
          label: 'Bỏ sót một góc khi trừ',
          wrongExample: r`$\widehat{D} = 360^\circ - 80^\circ - 110^\circ = 170^\circ$`,
          tip: r`Trừ đủ ba góc đã biết: $\widehat{D} = 360^\circ - 80^\circ - 110^\circ - 95^\circ = 75^\circ$.`,
        },
      ],
    },
    {
      slug: 'hinh-thang-can',
      title: 'Dùng tính chất và dấu hiệu nhận biết hình thang cân',
      description: r`Hình thang cân có hai góc kề một đáy bằng nhau, hai cạnh bên bằng nhau, hai đường chéo bằng nhau; nhận biết qua hai góc kề một đáy hoặc hai đường chéo bằng nhau.`,
      examplePattern: r`Hình thang cân $ABCD$ ($AB \parallel CD$) có $\widehat{C} = 65^\circ$. Tính các góc còn lại.`,
      errors: [
        {
          slug: 'goc-doi-bang-nhau',
          label: 'Cho hai góc đối của hình thang cân bằng nhau',
          wrongExample: r`$\widehat{A} = \widehat{C} = 65^\circ$`,
          tip: r`Hai góc kề một đáy bằng nhau: $\widehat{D} = \widehat{C} = 65^\circ$; hai góc kề cạnh bên bù nhau: $\widehat{A} = \widehat{B} = 115^\circ$.`,
        },
        {
          slug: 'canh-ben-bang-nhau-la-can',
          label: 'Cho rằng hình thang có hai cạnh bên bằng nhau là hình thang cân',
          wrongExample: r`Hình thang $ABCD$ có $AD = BC$ nên là hình thang cân`,
          tip: r`Hình bình hành cũng có hai cạnh bên bằng nhau; dùng dấu hiệu hai góc kề một đáy bằng nhau hoặc hai đường chéo bằng nhau.`,
        },
      ],
    },
    {
      slug: 'hinh-binh-hanh',
      title: 'Dùng tính chất của hình bình hành',
      description: r`Hình bình hành có các cạnh đối bằng nhau, các góc đối bằng nhau, hai góc kề một cạnh bù nhau, hai đường chéo cắt nhau tại trung điểm mỗi đường.`,
      examplePattern: r`Hình bình hành $ABCD$ có $\widehat{A} = 70^\circ$, $AB = 6$ cm, hai đường chéo cắt nhau tại $O$, $AC = 10$ cm. Tính các góc, $CD$ và $OA$.`,
      errors: [
        {
          slug: 'goc-ke-bang-nhau',
          label: 'Cho hai góc kề một cạnh bằng nhau',
          wrongExample: r`$\widehat{B} = \widehat{A} = 70^\circ$`,
          tip: r`Hai góc kề một cạnh bù nhau: $\widehat{B} = 110^\circ$; góc đối mới bằng nhau: $\widehat{C} = 70^\circ$.`,
        },
        {
          slug: 'duong-cheo-bang-nhau',
          label: 'Cho hai đường chéo của hình bình hành bằng nhau',
          wrongExample: r`Hình bình hành $ABCD$ có $AC = BD = 10$ cm`,
          tip: r`Hai đường chéo chỉ cắt nhau tại trung điểm mỗi đường ($OA = 5$ cm); bằng nhau là tính chất của hình chữ nhật.`,
        },
      ],
    },
    {
      slug: 'dau-hieu-hinh-binh-hanh',
      title: 'Chứng minh một tứ giác là hình bình hành',
      description: r`Dùng một trong các dấu hiệu: các cặp cạnh đối song song; các cặp cạnh đối bằng nhau; một cặp cạnh đối song song và bằng nhau; các góc đối bằng nhau; hai đường chéo cắt nhau tại trung điểm mỗi đường.`,
      examplePattern: r`Tứ giác $ABCD$ có $AB \parallel CD$ và $AB = CD$. Chứng minh $ABCD$ là hình bình hành.`,
      errors: [
        {
          slug: 'song-song-va-bang-khac-cap',
          label: 'Dùng cặp cạnh song song và cặp cạnh bằng nhau khác nhau',
          wrongExample: r`$AB \parallel CD$ và $AD = BC$ nên $ABCD$ là hình bình hành`,
          tip: r`Song song và bằng nhau phải cùng một cặp cạnh; $AB \parallel CD$, $AD = BC$ có thể là hình thang cân.`,
        },
        {
          slug: 'mot-cap-song-song',
          label: 'Kết luận khi mới có một cặp cạnh song song',
          wrongExample: r`$AB \parallel CD$ nên $ABCD$ là hình bình hành`,
          tip: r`Một cặp cạnh song song mới là hình thang; cần thêm $AB = CD$ hoặc $AD \parallel BC$.`,
        },
      ],
    },
    {
      slug: 'hinh-chu-nhat',
      title: 'Nhận biết hình chữ nhật và dùng tính chất đường trung tuyến của tam giác vuông',
      description: r`Nhận biết hình chữ nhật (tứ giác có ba góc vuông, hình bình hành có một góc vuông hoặc hai đường chéo bằng nhau); trong tam giác vuông, đường trung tuyến ứng với cạnh huyền bằng nửa cạnh huyền.`,
      examplePattern: r`Tam giác $ABC$ vuông tại $A$, $BC = 10$ cm, $M$ là trung điểm của $BC$. Tính $AM$.`,
      errors: [
        {
          slug: 'trung-tuyen-bang-canh-huyen',
          label: 'Cho đường trung tuyến ứng với cạnh huyền bằng cạnh huyền',
          wrongExample: r`$AM = BC = 10$ cm`,
          tip: r`Lấy $D$ đối xứng với $A$ qua $M$ được hình chữ nhật $ABDC$; hai đường chéo bằng nhau nên $AM = \frac{BC}{2} = 5$ cm.`,
        },
        {
          slug: 'mot-goc-vuong-la-hcn',
          label: 'Kết luận hình chữ nhật khi tứ giác bất kì có một góc vuông',
          wrongExample: r`Tứ giác $ABCD$ có $\widehat{A} = 90^\circ$ nên là hình chữ nhật`,
          tip: r`Tứ giác cần ba góc vuông; chỉ hình bình hành có một góc vuông mới là hình chữ nhật.`,
        },
      ],
    },
    {
      slug: 'hinh-thoi',
      title: 'Nhận biết và dùng tính chất của hình thoi',
      description: r`Hình thoi có bốn cạnh bằng nhau, hai đường chéo vuông góc và là phân giác các góc; nhận biết qua hình bình hành có hai cạnh kề bằng nhau, hai đường chéo vuông góc hoặc một đường chéo là phân giác.`,
      examplePattern: r`Hình bình hành $ABCD$ có $AC$ là tia phân giác của $\widehat{A}$. Chứng minh $ABCD$ là hình thoi.`,
      errors: [
        {
          slug: 'tu-giac-cheo-vuong-goc',
          label: 'Cho rằng tứ giác bất kì có hai đường chéo vuông góc là hình thoi',
          wrongExample: r`Tứ giác $ABCD$ có $AC \perp BD$ nên là hình thoi`,
          tip: r`Dấu hiệu này chỉ dùng cho hình bình hành; hình cánh diều cũng có hai đường chéo vuông góc mà không là hình thoi.`,
        },
        {
          slug: 'cheo-thoi-bang-nhau',
          label: 'Cho hai đường chéo của hình thoi bằng nhau',
          wrongExample: r`Hình thoi $ABCD$ có $AC = BD$`,
          tip: r`Hai đường chéo của hình thoi vuông góc nhưng thường không bằng nhau; nếu bằng nhau thì là hình vuông.`,
        },
      ],
    },
    {
      slug: 'hinh-vuong',
      title: 'Chứng minh một tứ giác là hình vuông',
      description: r`Nhận biết hình vuông: hình chữ nhật có hai cạnh kề bằng nhau (hoặc hai đường chéo vuông góc), hình thoi có một góc vuông (hoặc hai đường chéo bằng nhau).`,
      examplePattern: r`Hình chữ nhật $ABCD$ có $AB = BC$. Chứng minh $ABCD$ là hình vuông.`,
      errors: [
        {
          slug: 'bon-canh-bang-la-vuong',
          label: 'Cho rằng tứ giác có bốn cạnh bằng nhau là hình vuông',
          wrongExample: r`Tứ giác có $AB = BC = CD = DA$ nên là hình vuông`,
          tip: r`Bốn cạnh bằng nhau mới là hình thoi; cần thêm một góc vuông hoặc hai đường chéo bằng nhau.`,
        },
        {
          slug: 'thieu-dieu-kien-hinh-binh-hanh',
          label: 'Dùng tính chất đường chéo khi chưa có hình bình hành',
          wrongExample: r`Tứ giác $ABCD$ có $AC = BD$ và $AC \perp BD$ nên là hình vuông`,
          tip: r`Còn thiếu điều kiện hai đường chéo cắt nhau tại trung điểm mỗi đường; chứng minh hình bình hành trước.`,
        },
      ],
    },
  ],
}
