import type { TopicDef } from '../../types'

const r = String.raw

/**
 * Lớp 7 chỉ làm quen với biến cố và xác suất qua các biến cố đồng khả năng;
 * công thức “số kết quả thuận lợi / tổng số kết quả” học ở lớp 8.
 */
export const bienCoXacSuat: TopicDef = {
  slug: 'bien-co-xac-suat',
  title: 'Làm quen với biến cố và xác suất của biến cố',
  skills: [
    {
      slug: 'phan-loai-bien-co',
      title: 'Phân loại biến cố chắc chắn, không thể và ngẫu nhiên',
      description: r`Xác định một biến cố là chắc chắn (luôn xảy ra), không thể (không bao giờ xảy ra) hay ngẫu nhiên (có thể xảy ra hoặc không).`,
      examplePattern: r`Gieo một con xúc xắc. Các biến cố “số chấm nhỏ hơn $7$”, “số chấm bằng $7$”, “số chấm là số chẵn” thuộc loại nào?`,
      errors: [
        {
          slug: 'chac-chan-thanh-ngau-nhien',
          label: 'Xếp biến cố chắc chắn vào loại ngẫu nhiên',
          wrongExample: r`Gieo xúc xắc, “số chấm nhỏ hơn $7$” là biến cố ngẫu nhiên`,
          tip: r`Liệt kê các kết quả $1, 2, \ldots, 6$: tất cả đều nhỏ hơn $7$ nên đây là biến cố chắc chắn.`,
        },
        {
          slug: 'kho-xay-ra-la-khong-the',
          label: 'Cho rằng biến cố khó xảy ra là biến cố không thể',
          wrongExample: r`Hộp có $9$ bi xanh và $1$ bi đỏ, “lấy được bi đỏ” là biến cố không thể`,
          tip: r`Vẫn có $1$ bi đỏ nên có thể lấy được: đây là biến cố ngẫu nhiên; “không thể” là khi hộp không có bi đỏ nào.`,
        },
      ],
    },
    {
      slug: 'xac-suat-chac-chan-khong-the',
      title: 'Nêu xác suất của biến cố chắc chắn và biến cố không thể',
      description: r`Biến cố chắc chắn có xác suất bằng $1$, biến cố không thể có xác suất bằng $0$; xác suất của mọi biến cố nằm trong khoảng từ $0$ đến $1$.`,
      examplePattern: r`Túi chỉ có bi xanh. Tính xác suất của biến cố “lấy được bi xanh” và “lấy được bi vàng”.`,
      errors: [
        {
          slug: 'ghi-xac-suat-bang-100',
          label: 'Ghi xác suất của biến cố chắc chắn bằng 100',
          wrongExample: r`Xác suất của biến cố “lấy được bi xanh” bằng $100$`,
          tip: r`Xác suất là số từ $0$ đến $1$: biến cố chắc chắn có xác suất $1$ (tức $100\%$).`,
        },
        {
          slug: 'xac-suat-am',
          label: 'Cho xác suất âm khi biến cố không thể xảy ra',
          wrongExample: r`Xác suất của biến cố “lấy được bi vàng” là $-1$ vì túi không có bi vàng`,
          tip: r`Biến cố không thể có xác suất $0$; xác suất không bao giờ âm hay lớn hơn $1$.`,
        },
      ],
    },
    {
      slug: 'bien-co-dong-kha-nang',
      title: 'Tính xác suất khi các biến cố đồng khả năng',
      description: r`Khi có $k$ biến cố đồng khả năng, không xảy ra đồng thời và luôn có một biến cố xảy ra thì xác suất của mỗi biến cố là $\frac{1}{k}$.`,
      examplePattern: r`Gieo một con xúc xắc cân đối. Tính xác suất của biến cố “gieo được mặt $5$ chấm”.`,
      errors: [
        {
          slug: 'hai-kha-nang-duoc-khong',
          label: 'Cho rằng chỉ có hai khả năng “xảy ra” và “không xảy ra” nên xác suất là 1/2',
          wrongExample: r`Xác suất gieo được mặt $5$ chấm là $\frac{1}{2}$ vì chỉ có được hoặc không được`,
          tip: r`Hai khả năng đó không đồng khả năng; xúc xắc có $6$ mặt đồng khả năng nên xác suất là $\frac{1}{6}$.`,
        },
        {
          slug: 'khong-dong-kha-nang',
          label: 'Dùng 1/k khi các khả năng không ngang nhau',
          wrongExample: r`Hộp có $3$ bi đỏ, $1$ bi xanh; xác suất lấy được bi đỏ là $\frac{1}{2}$ vì có hai màu`,
          tip: r`Số bi mỗi màu khác nhau nên hai màu không đồng khả năng; chỉ dùng $\frac{1}{k}$ khi các khả năng ngang nhau.`,
        },
      ],
    },
    {
      slug: 'so-sanh-kha-nang',
      title: 'So sánh khả năng xảy ra của các biến cố',
      description: r`So sánh khả năng xảy ra của các biến cố dựa vào số lượng đối tượng (bi, thẻ, mặt) ứng với từng biến cố.`,
      examplePattern: r`Hộp có $5$ bi đỏ, $3$ bi xanh, $2$ bi vàng. Lấy ngẫu nhiên một viên. Biến cố nào có khả năng xảy ra cao nhất, thấp nhất?`,
      errors: [
        {
          slug: 'it-hon-de-lay-hon',
          label: 'Cho rằng màu có ít bi hơn thì dễ lấy được hơn',
          wrongExample: r`Bi vàng chỉ có $2$ viên nên dễ lấy được nhất`,
          tip: r`Màu nào nhiều bi hơn thì khả năng lấy được cao hơn: bi đỏ ($5$ viên) có khả năng cao nhất.`,
        },
        {
          slug: 'ngau-nhien-la-ngang-nhau',
          label: 'Cho rằng các biến cố ngẫu nhiên đều có khả năng như nhau',
          wrongExample: r`“Lấy được bi đỏ” và “lấy được bi xanh” có khả năng như nhau vì đều là biến cố ngẫu nhiên ($5$ đỏ, $3$ xanh)`,
          tip: r`Cùng là ngẫu nhiên nhưng khả năng có thể khác nhau: $5$ bi đỏ nhiều hơn $3$ bi xanh.`,
        },
      ],
    },
  ],
}
