import type { TopicDef } from '../../types'

const r = String.raw

export const duongThangSongSong: TopicDef = {
  slug: 'duong-thang-song-song',
  title: 'Hai đường thẳng song song, tiên đề Euclid và định lí',
  skills: [
    {
      slug: 'nhan-biet-cap-goc',
      title: 'Nhận biết cặp góc so le trong, cặp góc đồng vị',
      description: r`Khi đường thẳng $c$ cắt hai đường thẳng $a$, $b$, chỉ ra đúng các cặp góc so le trong và các cặp góc đồng vị.`,
      examplePattern: r`Đường thẳng $c$ cắt hai đường thẳng $a$, $b$ lần lượt tại $A$, $B$. Kể tên các cặp góc so le trong và các cặp góc đồng vị.`,
      errors: [
        {
          slug: 'nham-so-le-va-dong-vi',
          label: 'Nhầm cặp góc so le trong với cặp góc đồng vị',
          wrongExample: r`$\widehat{A_1}$ và $\widehat{B_1}$ (cùng vị trí ở hai giao điểm) là hai góc so le trong`,
          tip: r`Đồng vị: cùng vị trí ở hai giao điểm; so le trong: nằm giữa $a$, $b$ và ở hai phía của $c$.`,
        },
        {
          slug: 'chon-goc-nam-ngoai',
          label: 'Chọn góc nằm ngoài hai đường thẳng làm góc so le trong',
          wrongExample: r`Góc phía trên $a$ tại $A$ và góc phía dưới $b$ tại $B$ là cặp góc so le trong`,
          tip: r`“Trong” nghĩa là nằm giữa hai đường thẳng $a$ và $b$; tô màu dải giữa $a$, $b$ để em thấy.`,
        },
      ],
    },
    {
      slug: 'dau-hieu-song-song',
      title: 'Chứng minh hai đường thẳng song song bằng dấu hiệu nhận biết',
      description: r`Dùng dấu hiệu: một cặp góc so le trong (hoặc đồng vị) bằng nhau thì hai đường thẳng song song.`,
      examplePattern: r`Đường thẳng $c$ cắt $a$, $b$ tại $A$, $B$ với hai góc so le trong $\widehat{A_1} = \widehat{B_3} = 70^\circ$. Chứng minh $a \parallel b$.`,
      errors: [
        {
          slug: 'dung-cap-goc-bat-ki',
          label: 'Dùng cặp góc bằng nhau bất kì để kết luận song song',
          wrongExample: r`$\widehat{A_1} = \widehat{A_3}$ (đối đỉnh) nên $a \parallel b$`,
          tip: r`Dấu hiệu chỉ dùng cặp góc so le trong hoặc đồng vị nằm ở hai giao điểm khác nhau.`,
        },
        {
          slug: 'lap-luan-vong-tron',
          label: 'Dùng chính điều cần chứng minh làm lí do',
          wrongExample: r`Vì $a \parallel b$ nên $\widehat{A_1} = \widehat{B_3}$, vậy $a \parallel b$`,
          tip: r`Đang cần chứng minh $a \parallel b$ thì chưa được dùng nó; đi từ góc bằng nhau (đề cho) đến kết luận.`,
        },
      ],
    },
    {
      slug: 'tinh-goc-tu-song-song',
      title: 'Tính góc nhờ tính chất của hai đường thẳng song song',
      description: r`Hai đường thẳng song song bị một đường thẳng cắt thì các cặp góc so le trong bằng nhau, các cặp góc đồng vị bằng nhau; kết hợp kề bù để tính các góc còn lại.`,
      examplePattern: r`Cho $a \parallel b$, đường thẳng $c$ cắt $a$ tại $A$, cắt $b$ tại $B$, một góc tại $A$ bằng $115^\circ$. Tính bốn góc tại $B$.`,
      errors: [
        {
          slug: 'dung-khi-chua-song-song',
          label: 'Cho các góc so le trong bằng nhau khi chưa biết hai đường thẳng song song',
          wrongExample: r`$a$ và $b$ bị $c$ cắt nên $\widehat{A_1} = \widehat{B_3}$`,
          tip: r`Tính chất này chỉ đúng khi $a \parallel b$; kiểm tra giả thiết trước khi dùng.`,
        },
        {
          slug: 'moi-goc-deu-bang-nhau',
          label: 'Cho mọi góc tại giao điểm kia đều bằng góc đã biết',
          wrongExample: r`$a \parallel b$, một góc tại $A$ bằng $115^\circ$ nên cả bốn góc tại $B$ đều bằng $115^\circ$`,
          tip: r`Tại mỗi giao điểm có hai góc bằng $115^\circ$ và hai góc bằng $180^\circ - 115^\circ = 65^\circ$.`,
        },
      ],
    },
    {
      slug: 'tien-de-euclid',
      title: 'Vận dụng tiên đề Euclid về đường thẳng song song',
      description: r`Qua một điểm ở ngoài một đường thẳng chỉ có một đường thẳng song song với đường thẳng đó; dùng để suy ra hai đường thẳng trùng nhau, ba điểm thẳng hàng.`,
      examplePattern: r`Điểm $M$ nằm ngoài đường thẳng $a$, $MA \parallel a$ và $MB \parallel a$. Chứng minh ba điểm $M$, $A$, $B$ thẳng hàng.`,
      errors: [
        {
          slug: 've-duoc-nhieu-duong',
          label: 'Cho rằng qua một điểm kẻ được nhiều đường thẳng song song',
          wrongExample: r`Qua $M$ kẻ được vô số đường thẳng song song với $a$`,
          tip: r`Theo tiên đề Euclid chỉ có đúng một đường thẳng qua $M$ song song với $a$.`,
        },
        {
          slug: 'khong-suy-ra-trung-nhau',
          label: 'Không dùng tiên đề để suy ra hai đường thẳng trùng nhau',
          wrongExample: r`$MA \parallel a$, $MB \parallel a$ nhưng chưa kết luận được $M$, $A$, $B$ thẳng hàng`,
          tip: r`$MA$ và $MB$ cùng qua $M$, cùng song song với $a$ nên trùng nhau (tiên đề Euclid), suy ra $M$, $A$, $B$ thẳng hàng.`,
        },
      ],
    },
    {
      slug: 'vuong-goc-song-song',
      title: 'Suy luận về quan hệ vuông góc và song song',
      description: r`Hai đường thẳng phân biệt cùng vuông góc với đường thẳng thứ ba thì song song; đường thẳng vuông góc với một trong hai đường thẳng song song thì vuông góc với đường kia.`,
      examplePattern: r`Cho $a \perp c$, $b \perp c$ ($a$, $b$ phân biệt). Hỏi $a$ và $b$ có song song không? Nếu $d \perp a$ thì $d$ và $b$ có quan hệ gì?`,
      errors: [
        {
          slug: 'cung-vuong-goc-thi-vuong-goc',
          label: 'Cho rằng hai đường cùng vuông góc với đường thứ ba thì vuông góc với nhau',
          wrongExample: r`$a \perp c$ và $b \perp c$ nên $a \perp b$`,
          tip: r`Vẽ thử: hai đường cùng vuông góc với $c$ thì cùng hướng, nên $a \parallel b$.`,
        },
        {
          slug: 'khong-suy-ra-vuong-goc',
          label: 'Không suy ra được đường vuông góc với đường song song còn lại',
          wrongExample: r`$a \parallel b$ và $d \perp a$ nhưng chưa biết quan hệ giữa $d$ và $b$`,
          tip: r`$d$ cắt $a$ tạo góc $90^\circ$; góc đồng vị tại $b$ cũng bằng $90^\circ$ nên $d \perp b$.`,
        },
      ],
    },
    {
      slug: 'gia-thiet-ket-luan',
      title: 'Viết giả thiết và kết luận của một định lí',
      description: r`Tách định lí dạng “Nếu … thì …” thành giả thiết và kết luận, vẽ hình và viết bằng kí hiệu.`,
      examplePattern: r`Vẽ hình, viết giả thiết và kết luận của định lí: “Hai góc đối đỉnh thì bằng nhau”.`,
      errors: [
        {
          slug: 'dao-gt-kl',
          label: 'Đảo giả thiết với kết luận',
          wrongExample: r`GT: $\widehat{O_1} = \widehat{O_3}$; KL: $\widehat{O_1}$ và $\widehat{O_3}$ đối đỉnh`,
          tip: r`Viết lại định lí dạng “Nếu … thì …”: phần sau chữ “nếu” là giả thiết, phần sau chữ “thì” là kết luận.`,
        },
        {
          slug: 'khong-dung-ki-hieu',
          label: 'Chép nguyên câu chữ, không vẽ hình và dùng kí hiệu',
          wrongExample: r`GT: hai góc đối đỉnh; KL: thì bằng nhau (chưa đặt tên $\widehat{O_1}$, $\widehat{O_3}$)`,
          tip: r`Vẽ hình, đặt tên góc rồi viết: GT $\widehat{O_1}$, $\widehat{O_3}$ đối đỉnh; KL $\widehat{O_1} = \widehat{O_3}$.`,
        },
      ],
    },
  ],
}
