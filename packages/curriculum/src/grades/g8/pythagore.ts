import type { TopicDef } from '../../types'

const r = String.raw

export const pythagore: TopicDef = {
  slug: 'pythagore',
  title: 'Định lí Pythagore và ứng dụng',
  skills: [
    {
      slug: 'tinh-canh-huyen',
      title: 'Tính cạnh huyền của tam giác vuông',
      description: r`Trong tam giác vuông, bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông.`,
      examplePattern: r`Tam giác $ABC$ vuông tại $A$ có $AB = 6$ cm, $AC = 8$ cm. Tính $BC$.`,
      errors: [
        {
          slug: 'cong-canh-khong-binh-phuong',
          label: 'Cộng hai cạnh góc vuông mà không bình phương',
          wrongExample: r`$BC = 6 + 8 = 14$ cm`,
          tip: r`$BC^2 = 6^2 + 8^2 = 100$ nên $BC = 10$ cm; kiểm tra: cạnh huyền phải nhỏ hơn tổng hai cạnh kia.`,
        },
        {
          slug: 'quen-khai-can',
          label: 'Quên lấy căn bậc hai ở bước cuối',
          wrongExample: r`$BC = 6^2 + 8^2 = 100$ cm`,
          tip: r`$100$ là $BC^2$; $BC = \sqrt{100} = 10$ cm.`,
        },
      ],
    },
    {
      slug: 'tinh-canh-goc-vuong',
      title: 'Tính cạnh góc vuông khi biết cạnh huyền và cạnh còn lại',
      description: r`Từ $BC^2 = AB^2 + AC^2$ suy ra $AC^2 = BC^2 - AB^2$ khi tam giác vuông tại $A$.`,
      examplePattern: r`Tam giác $ABC$ vuông tại $A$ có $BC = 13$ cm, $AB = 5$ cm. Tính $AC$.`,
      errors: [
        {
          slug: 'cong-thay-vi-tru',
          label: 'Cộng bình phương thay vì trừ',
          wrongExample: r`$AC^2 = 13^2 + 5^2 = 194$`,
          tip: r`Cạnh huyền là cạnh lớn nhất: $AC^2 = 13^2 - 5^2 = 144$, nên $AC = 12$ cm.`,
        },
        {
          slug: 'nham-canh-huyen',
          label: 'Nhầm cạnh huyền',
          wrongExample: r`Tam giác vuông tại $A$: $AB^2 = AC^2 + BC^2$`,
          tip: r`Cạnh huyền đối diện góc vuông $A$, đó là $BC$: $BC^2 = AB^2 + AC^2$.`,
        },
      ],
    },
    {
      slug: 'dinh-li-dao',
      title: 'Nhận biết tam giác vuông bằng định lí Pythagore đảo',
      description: r`Nếu bình phương một cạnh bằng tổng bình phương hai cạnh kia thì tam giác vuông tại đỉnh đối diện cạnh đó.`,
      examplePattern: r`Tam giác $ABC$ có $AB = 9$ cm, $AC = 12$ cm, $BC = 15$ cm có phải tam giác vuông không? Nếu có thì vuông tại đỉnh nào?`,
      errors: [
        {
          slug: 'kiem-tra-sai-canh',
          label: 'Không so cạnh lớn nhất với hai cạnh còn lại',
          wrongExample: r`$9^2 + 15^2 \neq 12^2$ nên tam giác không vuông`,
          tip: r`So bình phương cạnh lớn nhất: $9^2 + 12^2 = 81 + 144 = 225 = 15^2$, nên tam giác vuông.`,
        },
        {
          slug: 'vuong-sai-dinh',
          label: 'Xác định sai đỉnh góc vuông',
          wrongExample: r`$BC^2 = AB^2 + AC^2$ nên tam giác vuông tại $B$`,
          tip: r`Góc vuông đối diện cạnh lớn nhất $BC$, nên tam giác vuông tại $A$.`,
        },
      ],
    },
    {
      slug: 'duong-cheo',
      title: 'Tính đường chéo của hình chữ nhật, hình vuông',
      description: r`Đường chéo chia hình chữ nhật thành hai tam giác vuông; dùng định lí Pythagore để tính độ dài đường chéo.`,
      examplePattern: r`Hình chữ nhật có hai cạnh $5$ cm và $12$ cm. Tính độ dài đường chéo. Hình vuông cạnh $4$ cm có đường chéo dài bao nhiêu?`,
      errors: [
        {
          slug: 'can-cua-tong',
          label: 'Khai căn từng số hạng',
          wrongExample: r`$\sqrt{5^2 + 12^2} = 5 + 12 = 17$`,
          tip: r`Tính tổng trước rồi mới khai căn: $\sqrt{25 + 144} = \sqrt{169} = 13$ cm.`,
        },
        {
          slug: 'cheo-gap-doi-canh',
          label: 'Cho đường chéo hình vuông gấp đôi cạnh',
          wrongExample: r`Hình vuông cạnh $4$ cm có đường chéo $8$ cm`,
          tip: r`$d^2 = 4^2 + 4^2 = 32$, nên $d = \sqrt{32} \approx 5{,}66$ cm; đường chéo luôn ngắn hơn tổng hai cạnh.`,
        },
      ],
    },
    {
      slug: 'ung-dung-thuc-te',
      title: 'Giải bài toán thực tế bằng định lí Pythagore',
      description: r`Nhận ra tam giác vuông trong tình huống thực tế (thang dựa tường, khoảng cách, màn hình), xác định đúng cạnh huyền rồi tính.`,
      examplePattern: r`Một chiếc thang dài $5$ m dựa vào tường, chân thang cách chân tường $1{,}4$ m. Đầu thang ở độ cao bao nhiêu mét?`,
      errors: [
        {
          slug: 'thang-la-canh-goc-vuong',
          label: 'Coi chiếc thang là cạnh góc vuông',
          wrongExample: r`$h^2 = 5^2 + 1{,}4^2$`,
          tip: r`Thang nối mặt đất với tường nên là cạnh huyền: $h^2 = 5^2 - 1{,}4^2 = 23{,}04$, $h = 4{,}8$ m.`,
        },
        {
          slug: 'binh-phuong-thap-phan',
          label: 'Bình phương số thập phân bằng cách nhân với 2',
          wrongExample: r`$1{,}4^2 = 2{,}8$`,
          tip: r`Bình phương là nhân với chính nó: $1{,}4 \cdot 1{,}4 = 1{,}96$.`,
        },
      ],
    },
  ],
}
