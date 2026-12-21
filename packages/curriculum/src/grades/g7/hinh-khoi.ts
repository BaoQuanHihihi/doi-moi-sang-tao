import type { TopicDef } from '../../types'

const r = String.raw

/** Hình chóp đều học ở lớp 8 theo sách Kết nối tri thức. */
export const hinhKhoi: TopicDef = {
  slug: 'hinh-khoi',
  title: 'Hình hộp chữ nhật, hình lập phương và hình lăng trụ đứng',
  skills: [
    {
      slug: 'yeu-to-hinh-hop',
      title: 'Nhận biết các yếu tố của hình hộp chữ nhật và hình lập phương',
      description: r`Đếm số đỉnh, cạnh, mặt; chỉ ra các cạnh bằng nhau, các mặt đối diện và đường chéo của hình hộp chữ nhật, hình lập phương.`,
      examplePattern: r`Hình hộp chữ nhật $ABCD.A'B'C'D'$ có bao nhiêu đỉnh, cạnh, mặt? Kể tên các cạnh bằng cạnh $AA'$.`,
      errors: [
        {
          slug: 'dem-thieu-canh',
          label: 'Đếm thiếu các cạnh bị che khuất',
          wrongExample: r`Hình hộp chữ nhật có $9$ cạnh`,
          tip: r`Đếm theo nhóm: $4$ cạnh đáy dưới, $4$ cạnh đáy trên, $4$ cạnh bên, tổng cộng $12$ cạnh.`,
        },
        {
          slug: 'nham-duong-cheo-mat',
          label: 'Nhầm đường chéo của một mặt với đường chéo của hình hộp',
          wrongExample: r`$AC$ là một đường chéo của hình hộp $ABCD.A'B'C'D'$`,
          tip: r`$AC$ nằm trên mặt đáy nên là đường chéo của mặt; đường chéo của hình hộp nối hai đỉnh không cùng mặt, như $AC'$.`,
        },
      ],
    },
    {
      slug: 'dien-tich-hinh-hop',
      title: 'Tính diện tích xung quanh của hình hộp chữ nhật, hình lập phương',
      description: r`Dùng $S_{xq} = 2(a + b) \cdot c$ cho hình hộp chữ nhật, $S_{xq} = 4a^2$ cho hình lập phương; cộng thêm hai đáy khi cần tính tổng diện tích các mặt.`,
      examplePattern: r`Hình hộp chữ nhật có chiều dài $8$ cm, chiều rộng $5$ cm, chiều cao $4$ cm. Tính diện tích xung quanh.`,
      errors: [
        {
          slug: 'nham-voi-the-tich',
          label: 'Nhân ba kích thước khi tính diện tích xung quanh',
          wrongExample: r`$S_{xq} = 8 \cdot 5 \cdot 4 = 160 \text{ cm}^2$`,
          tip: r`$8 \cdot 5 \cdot 4$ là thể tích; diện tích xung quanh là chu vi đáy nhân chiều cao: $2(8 + 5) \cdot 4 = 104 \text{ cm}^2$.`,
        },
        {
          slug: 'quen-hai-day',
          label: 'Tính tổng diện tích các mặt mà quên hai mặt đáy',
          wrongExample: r`Tổng diện tích các mặt của hình lập phương cạnh $3$ cm là $4 \cdot 3^2 = 36 \text{ cm}^2$`,
          tip: r`Hình lập phương có $6$ mặt: $6 \cdot 3^2 = 54 \text{ cm}^2$; $4a^2$ chỉ là diện tích xung quanh.`,
        },
      ],
    },
    {
      slug: 'the-tich-hinh-hop',
      title: 'Tính thể tích hình hộp chữ nhật, hình lập phương',
      description: r`Dùng $V = a \cdot b \cdot c$ và $V = a^3$; đổi đơn vị thể tích ($1 \text{ dm}^3 = 1$ lít, $1 \text{ m}^3 = 1\,000 \text{ dm}^3$).`,
      examplePattern: r`Một bể nước dạng hình hộp chữ nhật dài $2$ m, rộng $1{,}5$ m, cao $1$ m. Bể chứa được nhiều nhất bao nhiêu lít nước?`,
      errors: [
        {
          slug: 'doi-don-vi-the-tich',
          label: 'Đổi đơn vị thể tích như đơn vị độ dài',
          wrongExample: r`$3 \text{ m}^3 = 30 \text{ dm}^3 = 30$ lít`,
          tip: r`$1 \text{ m}^3 = 1\,000 \text{ dm}^3$ nên $3 \text{ m}^3 = 3\,000 \text{ dm}^3 = 3\,000$ lít.`,
        },
        {
          slug: 'lap-phuong-nhan-3',
          label: 'Tính thể tích hình lập phương bằng cạnh nhân 3',
          wrongExample: r`Hình lập phương cạnh $4$ cm có $V = 4 \cdot 3 = 12 \text{ cm}^3$`,
          tip: r`$V = a^3 = 4 \cdot 4 \cdot 4 = 64 \text{ cm}^3$.`,
        },
      ],
    },
    {
      slug: 'yeu-to-lang-tru',
      title: 'Nhận biết đáy, mặt bên và chiều cao của hình lăng trụ đứng',
      description: r`Với lăng trụ đứng tam giác, tứ giác: chỉ ra hai mặt đáy (song song, bằng nhau), các mặt bên là hình chữ nhật, chiều cao là độ dài cạnh bên.`,
      examplePattern: r`Hình lăng trụ đứng tam giác $ABC.A'B'C'$ có bao nhiêu mặt bên? Kể tên hai mặt đáy và các cạnh bên.`,
      errors: [
        {
          slug: 'mat-nam-duoi-la-day',
          label: 'Chọn mặt nằm dưới trong hình vẽ làm mặt đáy',
          wrongExample: r`Lăng trụ đứng tam giác đặt nằm ngang có mặt đáy là hình chữ nhật $ABB'A'$`,
          tip: r`Hai mặt đáy là hai tam giác bằng nhau, song song ($ABC$ và $A'B'C'$), dù hình được đặt thế nào.`,
        },
        {
          slug: 'dem-sai-mat-ben',
          label: 'Đếm sai số mặt bên',
          wrongExample: r`Lăng trụ đứng tam giác có $4$ mặt bên`,
          tip: r`Số mặt bên bằng số cạnh của đáy: đáy là tam giác thì có $3$ mặt bên hình chữ nhật.`,
        },
      ],
    },
    {
      slug: 'dien-tich-xung-quanh-lang-tru',
      title: 'Tính diện tích xung quanh của hình lăng trụ đứng',
      description: r`Dùng $S_{xq} = C \cdot h$ với $C$ là chu vi đáy, $h$ là chiều cao của lăng trụ.`,
      examplePattern: r`Lăng trụ đứng có đáy là tam giác với các cạnh $3$ cm, $4$ cm, $5$ cm, chiều cao $10$ cm. Tính diện tích xung quanh.`,
      errors: [
        {
          slug: 'dung-dien-tich-day',
          label: 'Dùng diện tích đáy thay cho chu vi đáy',
          wrongExample: r`$S_{xq} = 6 \cdot 10 = 60 \text{ cm}^2$ (lấy $6 \text{ cm}^2$ là diện tích đáy)`,
          tip: r`Diện tích xung quanh dùng chu vi đáy: $(3 + 4 + 5) \cdot 10 = 120 \text{ cm}^2$.`,
        },
        {
          slug: 'nham-chieu-cao',
          label: 'Lấy chiều cao của tam giác đáy làm chiều cao lăng trụ',
          wrongExample: r`Tam giác đáy có chiều cao $4$ cm nên $S_{xq} = 12 \cdot 4 = 48 \text{ cm}^2$`,
          tip: r`Chiều cao lăng trụ là độ dài cạnh bên ($10$ cm), khác chiều cao của tam giác đáy.`,
        },
      ],
    },
    {
      slug: 'the-tich-lang-tru',
      title: 'Tính thể tích của hình lăng trụ đứng',
      description: r`Dùng $V = S \cdot h$ với $S$ là diện tích đáy (tam giác, hình chữ nhật, hình thang), $h$ là chiều cao của lăng trụ.`,
      examplePattern: r`Lăng trụ đứng có đáy là tam giác vuông với hai cạnh góc vuông $6$ cm và $8$ cm, chiều cao lăng trụ $12$ cm. Tính thể tích.`,
      errors: [
        {
          slug: 'quen-chia-doi-day-tam-giac',
          label: 'Quên chia đôi khi tính diện tích đáy tam giác',
          wrongExample: r`$V = 6 \cdot 8 \cdot 12 = 576 \text{ cm}^3$`,
          tip: r`Diện tích đáy tam giác vuông là $\frac{1}{2} \cdot 6 \cdot 8 = 24 \text{ cm}^2$, nên $V = 24 \cdot 12 = 288 \text{ cm}^3$.`,
        },
        {
          slug: 'dung-chu-vi-day',
          label: 'Dùng chu vi đáy thay cho diện tích đáy khi tính thể tích',
          wrongExample: r`Đáy là tam giác vuông có cạnh góc vuông $9$ cm, $12$ cm, cạnh huyền $15$ cm, cao $10$ cm: $V = (9 + 12 + 15) \cdot 10 = 360 \text{ cm}^3$`,
          tip: r`Thể tích dùng diện tích đáy: $\frac{1}{2} \cdot 9 \cdot 12 = 54 \text{ cm}^2$, nên $V = 54 \cdot 10 = 540 \text{ cm}^3$.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế về hình hộp và lăng trụ đứng',
      description: r`Tính lượng nước, vật liệu, diện tích cần sơn của vật có dạng hình hộp chữ nhật, lăng trụ đứng; xác định đúng những mặt cần tính.`,
      examplePattern: r`Một bể kính dạng hình hộp chữ nhật không nắp, dài $80$ cm, rộng $50$ cm, cao $45$ cm. Tính diện tích kính cần dùng.`,
      errors: [
        {
          slug: 'tinh-ca-nap',
          label: 'Tính cả mặt nắp khi bể không có nắp',
          wrongExample: r`Diện tích kính là $11\,700 + 2 \cdot 4\,000 = 19\,700 \text{ cm}^2$`,
          tip: r`Bể không nắp chỉ có một mặt đáy: $11\,700 + 4\,000 = 15\,700 \text{ cm}^2$.`,
        },
        {
          slug: 'nham-muc-nuoc',
          label: 'Dùng chiều cao bể thay cho chiều cao mực nước',
          wrongExample: r`Bể cao $45$ cm, nước cao $30$ cm; thể tích nước là $80 \cdot 50 \cdot 45$`,
          tip: r`Thể tích nước tính theo chiều cao mực nước: $80 \cdot 50 \cdot 30 = 120\,000 \text{ cm}^3 = 120$ lít.`,
        },
      ],
    },
  ],
}
