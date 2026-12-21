import type { TopicDef } from '../../types'

const r = String.raw

export const tamGiacDongDang: TopicDef = {
  slug: 'tam-giac-dong-dang',
  title: 'Tam giác đồng dạng',
  skills: [
    {
      slug: 'khai-niem-ti-so',
      title: 'Viết đúng tam giác đồng dạng và dùng tỉ số đồng dạng',
      description: r`Viết hai tam giác đồng dạng theo đúng thứ tự đỉnh tương ứng; từ tỉ số đồng dạng $k$ tính độ dài cạnh tương ứng.`,
      examplePattern: r`Cho $\triangle ABC \backsim \triangle DEF$ theo tỉ số đồng dạng $k = \frac{2}{3}$ và $AB = 4$ cm. Tính $DE$.`,
      errors: [
        {
          slug: 'nhan-thay-vi-chia-k',
          label: 'Nhân với k thay vì chia khi tìm cạnh của tam giác thứ hai',
          wrongExample: r`$DE = \frac{2}{3} \cdot 4 = \frac{8}{3}$ cm`,
          tip: r`$k = \frac{AB}{DE}$ nên $DE = AB : k = 4 : \frac{2}{3} = 6$ cm.`,
        },
        {
          slug: 'sai-canh-tuong-ung',
          label: 'Lập tỉ số với cạnh không tương ứng',
          wrongExample: r`$\triangle ABC \backsim \triangle DEF$ nên $\frac{AB}{EF} = \frac{AC}{DF}$`,
          tip: r`Cạnh tương ứng theo thứ tự đỉnh: $\frac{AB}{DE} = \frac{BC}{EF} = \frac{CA}{FD}$.`,
        },
      ],
    },
    {
      slug: 'truong-hop-ccc',
      title: 'Chứng minh hai tam giác đồng dạng theo trường hợp c.c.c',
      description: r`Lập tỉ số ba cặp cạnh tương ứng (xếp theo thứ tự độ dài) và kiểm tra chúng bằng nhau.`,
      examplePattern: r`$\triangle ABC$ có $AB = 4$, $BC = 6$, $CA = 5$; $\triangle DEF$ có $DE = 8$, $EF = 12$, $FD = 10$ (cm). Hai tam giác có đồng dạng không?`,
      errors: [
        {
          slug: 'ghep-cap-sai-thu-tu',
          label: 'Ghép cặp cạnh không theo thứ tự độ dài',
          wrongExample: r`$\frac{4}{12} \neq \frac{6}{8}$ nên hai tam giác không đồng dạng`,
          tip: r`Ghép cạnh nhỏ với nhỏ, lớn với lớn: $\frac{4}{8} = \frac{5}{10} = \frac{6}{12} = \frac{1}{2}$ nên đồng dạng.`,
        },
        {
          slug: 'chi-hai-ti-so',
          label: 'Kết luận c.c.c khi mới có hai tỉ số bằng nhau',
          wrongExample: r`$\frac{AB}{DE} = \frac{BC}{EF}$ nên $\triangle ABC \backsim \triangle DEF$ (c.c.c)`,
          tip: r`c.c.c cần đủ ba tỉ số bằng nhau; nếu chỉ có hai thì cần thêm góc xen giữa (c.g.c).`,
        },
      ],
    },
    {
      slug: 'truong-hop-cgc',
      title: 'Chứng minh hai tam giác đồng dạng theo trường hợp c.g.c',
      description: r`Chỉ ra hai cặp cạnh tương ứng tỉ lệ và góc xen giữa hai cặp cạnh đó bằng nhau.`,
      examplePattern: r`Tam giác $ABC$ có $AB = 6$, $AC = 9$; lấy $D \in AB$, $E \in AC$ với $AD = 3$, $AE = 2$. Chứng minh $\triangle ADE \backsim \triangle ACB$.`,
      errors: [
        {
          slug: 'goc-khong-xen-giua',
          label: 'Dùng góc không xen giữa hai cặp cạnh tỉ lệ',
          wrongExample: r`$\frac{AD}{AC} = \frac{AE}{AB}$ và $\widehat{B} = \widehat{E}$ nên hai tam giác đồng dạng (c.g.c)`,
          tip: r`Góc phải xen giữa hai cặp cạnh tỉ lệ: ở đây là $\widehat{A}$ chung.`,
        },
        {
          slug: 'sai-thu-tu-dinh',
          label: 'Viết sai thứ tự đỉnh tương ứng',
          wrongExample: r`$\frac{AD}{AC} = \frac{AE}{AB}$ nên $\triangle ADE \backsim \triangle ABC$`,
          tip: r`$AD$ ứng với $AC$, $AE$ ứng với $AB$ nên $D \leftrightarrow C$, $E \leftrightarrow B$: viết $\triangle ADE \backsim \triangle ACB$.`,
        },
      ],
    },
    {
      slug: 'truong-hop-gg',
      title: 'Chứng minh hai tam giác đồng dạng theo trường hợp g.g',
      description: r`Chỉ ra hai cặp góc tương ứng bằng nhau (có thể tính góc thứ ba hoặc dùng góc chung, góc so le, đồng vị).`,
      examplePattern: r`$\triangle ABC$ có $\widehat{A} = 50^\circ$, $\widehat{B} = 70^\circ$; $\triangle MNP$ có $\widehat{M} = 50^\circ$, $\widehat{P} = 60^\circ$. Hai tam giác có đồng dạng không?`,
      errors: [
        {
          slug: 'khong-tinh-goc-thu-ba',
          label: 'Không tính góc thứ ba nên kết luận sai',
          wrongExample: r`$\widehat{B} = 70^\circ \neq \widehat{P} = 60^\circ$ nên hai tam giác không đồng dạng`,
          tip: r`Tính góc còn lại: $\widehat{C} = 60^\circ = \widehat{P}$, $\widehat{N} = 70^\circ = \widehat{B}$; có hai cặp góc bằng nhau nên đồng dạng.`,
        },
        {
          slug: 'ghep-dinh-sai',
          label: 'Ghép đỉnh không theo cặp góc bằng nhau',
          wrongExample: r`$\triangle ABC \backsim \triangle MPN$`,
          tip: r`Ghép theo góc bằng nhau: $A \leftrightarrow M$, $B \leftrightarrow N$, $C \leftrightarrow P$, nên viết $\triangle ABC \backsim \triangle MNP$.`,
        },
      ],
    },
    {
      slug: 'tam-giac-vuong',
      title: 'Chứng minh hai tam giác vuông đồng dạng và suy ra hệ thức',
      description: r`Hai tam giác vuông đồng dạng khi có một góc nhọn bằng nhau, hoặc hai cạnh góc vuông tỉ lệ, hoặc cạnh huyền và một cạnh góc vuông tỉ lệ; từ đó suy ra hệ thức giữa các cạnh.`,
      examplePattern: r`Tam giác $ABC$ vuông tại $A$ có đường cao $AH$. Chứng minh $\triangle HBA \backsim \triangle ABC$ rồi suy ra $AB^2 = BH \cdot BC$.`,
      errors: [
        {
          slug: 'bo-qua-goc-chung',
          label: 'Không nhận ra góc nhọn chung',
          wrongExample: r`$\triangle HBA$ và $\triangle ABC$ chưa có cặp góc nhọn nào bằng nhau`,
          tip: r`Hai tam giác vuông có chung góc nhọn $\widehat{B}$, nên đồng dạng.`,
        },
        {
          slug: 'ti-le-sai-thu-tu',
          label: 'Lập tỉ lệ không theo thứ tự đỉnh',
          wrongExample: r`$\triangle HBA \backsim \triangle ABC \Rightarrow \frac{HB}{AB} = \frac{AB}{AC}$`,
          tip: r`Theo thứ tự đỉnh: $\frac{HB}{AB} = \frac{BA}{BC}$, suy ra $AB^2 = BH \cdot BC$.`,
        },
      ],
    },
    {
      slug: 'ung-dung-thuc-te',
      title: 'Ứng dụng tam giác đồng dạng để đo đạc gián tiếp',
      description: r`Tạo hai tam giác đồng dạng (bóng nắng, gương phẳng, thước ngắm) để tính chiều cao hoặc khoảng cách không đo trực tiếp được.`,
      examplePattern: r`Đặt một tấm gương trên mặt đất cách chân cây $10$ m. Một người đứng cách gương $2$ m, mắt cao $1{,}5$ m, nhìn thấy ngọn cây trong gương. Tính chiều cao của cây.`,
      errors: [
        {
          slug: 'ghep-sai-tam-giac',
          label: 'Ghép cạnh của hai tam giác không tương ứng',
          wrongExample: r`$\frac{h}{2} = \frac{1{,}5}{10} \Rightarrow h = 0{,}3$ m`,
          tip: r`Cạnh của cùng một tam giác đặt cùng một tỉ số: $\frac{h}{10} = \frac{1{,}5}{2}$, nên $h = 7{,}5$ m.`,
        },
        {
          slug: 'khong-chung-minh-dong-dang',
          label: 'Lập tỉ lệ mà không chỉ ra hai tam giác đồng dạng',
          wrongExample: r`$\frac{h}{10} = \frac{1{,}5}{2}$ (không giải thích)`,
          tip: r`Nêu lí do trước: hai tam giác vuông có góc tới bằng góc phản xạ nên đồng dạng, rồi mới lập tỉ lệ.`,
        },
      ],
    },
  ],
}
